import os
from neo4j import GraphDatabase
from dotenv import load_dotenv

load_dotenv()

class Neo4jClient:
    def __init__(self):
        uri = os.environ.get("NEO4J_URI")
        user = os.environ.get("NEO4J_USERNAME")
        password = os.environ.get("NEO4J_PASSWORD")
        
        if not uri or not password:
            print("Warning: Neo4j credentials not found in environment.")
            self.driver = None
        else:
            self.driver = GraphDatabase.driver(uri, auth=(user, password))

    def close(self):
        if self.driver:
            self.driver.close()

    def clear_graph(self):
        if not self.driver:
            return False
            
        with self.driver.session() as session:
            # Wipe existing data
            session.run("MATCH (n) DETACH DELETE n")
            return True

    def get_graph_data(self):
        if not self.driver:
            return {"nodes": [], "links": []}
            
        with self.driver.session() as session:
            # Fetch all nodes
            result_nodes = session.run("MATCH (n) RETURN n")
            nodes = []
            for record in result_nodes:
                node = record["n"]
                nodes.append({
                    "id": node.get("id"),
                    "name": node.get("name"),
                    "type": node.get("type"),
                    "group": node.get("group")
                })
                
            # Fetch all relationships
            result_links = session.run("MATCH (s)-[r]->(t) RETURN s.id as source, t.id as target, type(r) as label")
            links = []
            for record in result_links:
                links.append({
                    "source": record["source"],
                    "target": record["target"],
                    "label": record["label"]
                })
                
            return {"nodes": nodes, "links": links}

    def update_graph_data(self, nodes, links):
        if not self.driver:
            return False
            
        with self.driver.session() as session:
            # Wipe existing data
            session.run("MATCH (n) DETACH DELETE n")
            
            # Insert new nodes
            for node in nodes:
                session.run(
                    "CREATE (n {id: $id, name: $name, type: $type, group: $group})",
                    id=node.get("id"),
                    name=node.get("name"),
                    type=node.get("type", "Entity"),
                    group=node.get("group", 5)
                )
                
            # Insert new links
            for link in links:
                source = link.get("source")
                target = link.get("target")
                label = link.get("label", "RELATED_TO").upper()
                # Sanitize label for Cypher (alphanumeric and underscore only)
                label = "".join(c for c in label if c.isalnum() or c == '_')
                if not label:
                    label = "RELATED_TO"
                    
                session.run(
                    f"MATCH (s {{id: $source}}) MATCH (t {{id: $target}}) CREATE (s)-[:{label}]->(t)",
                    source=source,
                    target=target
                )
            return True

# Create a singleton instance
client = Neo4jClient()
