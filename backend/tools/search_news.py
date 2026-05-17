import urllib.request
import urllib.parse
import xml.etree.ElementTree as ET
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

def search_news(query: str, max_results: int = 5) -> list:
    """
    Searches Google News RSS for the given query.
    Returns a list of dictionaries containing title, source, and published_at.
    """
    logger.info(f"Searching live news for: {query}")
    try:
        encoded_query = urllib.parse.quote(query)
        url = f"https://news.google.com/rss/search?q={encoded_query}&hl=en-US&gl=US&ceid=US:en"
        
        req = urllib.request.Request(
            url, 
            headers={'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)'}
        )
        
        response = urllib.request.urlopen(req)
        xml_data = response.read()
        root = ET.fromstring(xml_data)
        
        articles = []
        # Find all <item> tags
        for item in root.findall('.//item')[:max_results]:
            title = item.find('title').text if item.find('title') is not None else ""
            pub_date = item.find('pubDate').text if item.find('pubDate') is not None else ""
            source = item.find('source').text if item.find('source') is not None else "Google News"
            
            articles.append({
                "title": title,
                "source": source,
                "published_at": pub_date,
                "description": title # RSS usually just has title in desc, so we use title
            })
            
        logger.info(f"Successfully fetched {len(articles)} articles from Google News.")
        return articles
    except Exception as e:
        logger.error(f"Error searching news via Google News RSS: {e}")
        return []

if __name__ == "__main__":
    # Test the tool
    query = "Hindenburg report Indian banks"
    print(f"Searching for: {query}")
    results = search_news(query)
    for res in results:
        print(f"\n- {res['title']} ({res['source']}, {res['published_at']})")
