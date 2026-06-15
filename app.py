import os
import time
import requests
import xml.etree.ElementTree as ET
from bs4 import BeautifulSoup
from flask import Flask, jsonify, render_template, request

app = Flask(__name__)

# Constants
FEED_URL = "https://docs.cloud.google.com/feeds/bigquery-release-notes.xml"
CACHE_DURATION_SECS = 600  # 10 minutes

# In-memory cache
cache = {
    "data": None,
    "timestamp": 0,
    "feed_updated": None
}

def clean_html_text(html_content):
    """
    Helper to extract clean plain text from HTML for Twitter/X draft generation.
    It removes tags, fixes spacing, and resolves links to a readable format.
    """
    if not html_content:
        return ""
    soup = BeautifulSoup(html_content, 'html.parser')
    
    # Replace links with text + href in parenthesis if needed, or just keep text
    # Since tweets are short, we'll keep the text and add the official URL separately.
    # We can also format inline code blocks or strong tags nicely.
    for code in soup.find_all('code'):
        if code.string:
            code.replace_with(f"`{code.string}`")
            
    for strong in soup.find_all('strong'):
        if strong.string:
            strong.replace_with(f"*{strong.string}*")
            
    # Get clean text
    text = soup.get_text(separator=' ', strip=True)
    # Normalize multiple spaces
    text = " ".join(text.split())
    return text

def parse_release_notes_feed():
    """
    Fetches the Atom feed from GCP, parses entries, and splits multi-item entries
    into individual release items by <h3> headers.
    """
    try:
        response = requests.get(FEED_URL, timeout=15)
        response.raise_for_status()
    except Exception as e:
        # If fetch fails but we have cached data, reuse it
        if cache["data"] is not None:
            print(f"Error fetching feed: {e}. Serving stale cache.")
            return cache["data"], cache["feed_updated"], True
        raise e

    root = ET.fromstring(response.content)
    ns = {'atom': 'http://www.w3.org/2005/Atom'}
    
    # Extract feed-level metadata
    feed_updated = root.find('atom:updated', ns)
    feed_updated_str = feed_updated.text if feed_updated is not None else None

    entries = root.findall('atom:entry', ns)
    parsed_items = []

    for entry in entries:
        date_str = entry.find('atom:title', ns).text
        entry_id = entry.find('atom:id', ns).text
        
        # Extract link
        link_el = entry.find("atom:link[@rel='alternate']", ns)
        if link_el is None:
            link_el = entry.find('atom:link', ns)
        link = link_el.attrib.get('href', '') if link_el is not None else ''
        
        content_el = entry.find('atom:content', ns)
        
        if content_el is not None and content_el.text:
            soup = BeautifulSoup(content_el.text, 'html.parser')
            h3s = soup.find_all('h3')
            
            if not h3s:
                # Fallback: if no h3s, treat whole block as single update
                clean_text = clean_html_text(content_el.text)
                parsed_items.append({
                    'id': entry_id,
                    'date': date_str,
                    'type': 'Update',
                    'description': content_el.text,
                    'clean_text': clean_text,
                    'link': link
                })
                continue
            
            for i, h3 in enumerate(h3s):
                item_type = h3.get_text(strip=True)
                
                # Gather all sibling nodes until the next h3
                sibling_html = []
                curr = h3.next_sibling
                while curr and curr.name != 'h3':
                    sibling_html.append(str(curr))
                    curr = curr.next_sibling
                
                description_html = "".join(sibling_html).strip()
                clean_text = clean_html_text(description_html)
                
                # Sub-item specific ID
                sub_id = f"{entry_id}#item-{i}"
                
                parsed_items.append({
                    'id': sub_id,
                    'date': date_str,
                    'type': item_type,
                    'description': description_html,
                    'clean_text': clean_text,
                    'link': f"{link}#item-{i}" if link else ""
                })
                
    return parsed_items, feed_updated_str, False

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/api/releases')
def get_releases():
    force_refresh = request.args.get('force', 'false').lower() == 'true'
    now = time.time()
    
    # If cache is valid and no force refresh, return cache
    if not force_refresh and cache["data"] is not None and (now - cache["timestamp"] < CACHE_DURATION_SECS):
        return jsonify({
            "releases": cache["data"],
            "feed_updated": cache["feed_updated"],
            "cached": True,
            "cache_age_seconds": int(now - cache["timestamp"])
        })
        
    try:
        data, feed_updated, served_stale = parse_release_notes_feed()
        if not served_stale:
            cache["data"] = data
            cache["timestamp"] = now
            cache["feed_updated"] = feed_updated
            
        return jsonify({
            "releases": data,
            "feed_updated": feed_updated,
            "cached": served_stale,
            "cache_age_seconds": int(now - cache["timestamp"]) if served_stale else 0
        })
    except Exception as e:
        return jsonify({
            "error": "Failed to fetch or parse release notes feed.",
            "details": str(e)
        }), 500

if __name__ == '__main__':
    # Bind to all interfaces to support local network access
    app.run(host='0.0.0.0', port=5000, debug=True)
