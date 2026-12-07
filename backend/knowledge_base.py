
import numpy as np
import chromadb
from pathlib import Path
from chromadb.utils.embedding_functions import DefaultEmbeddingFunction

# ChromaDB built-in Hugging Face embedding model
embedding_function = DefaultEmbeddingFunction()

# Optional FAISS import
try:
    import faiss
    FAISS_AVAILABLE = True
    print("FAISS loaded successfully!")
except Exception as error:
    faiss = None
    FAISS_AVAILABLE = False
    print("FAISS unavailable:", error)
    print("Using ChromaDB for local vector search.")

# Marketing knowledge
documents = [
    "Instagram marketing works well with Reels, Stories, carousels, hashtags and influencer collaborations.",
    "Brand awareness campaigns focus on increasing brand recognition, reach, visibility and audience engagement.",
    "Lead generation campaigns encourage customers to submit contact information through forms, landing pages and offers.",
    "Sales pitches should explain the product, customer problem, key benefits and a clear call to action.",
    "A good marketing campaign must identify its target audience, platform, campaign goal and content strategy.",
    "College students often respond to affordable products, modern designs, technology, lifestyle benefits and student discounts.",
    "Small business owners value affordable solutions that save time, improve productivity and support business growth.",
    "Email marketing helps businesses communicate offers, product updates and personalized messages to customers.",
    "Customer engagement can be improved through polls, contests, questions, useful content and interactive social media posts.",
    "A strong call to action encourages customers to take a specific step such as buying, registering, contacting or exploring a product."
]

# ChromaDB persistent storage
db_path = Path(__file__).parent / "chroma_db"
client = chromadb.PersistentClient(path=str(db_path))

collection = client.get_or_create_collection(
    name="marketai_knowledge",
    metadata={"hnsw:space": "cosine"},
    embedding_function=embedding_function
)

faiss_index = None
initialized = False


# Generate embeddings using ChromaDB
def generate_embeddings(texts):
    vectors = embedding_function(texts)
    return np.asarray(vectors, dtype=np.float32)


# Initialize the knowledge base
def initialize_knowledge_base():
    global faiss_index, initialized

    if initialized:
        return

    print("Generating local marketing embeddings...")

    embeddings = generate_embeddings(documents)

    if collection.count() == 0:
        collection.add(
            ids=[f"doc_{i}" for i in range(len(documents))],
            documents=documents,
            embeddings=embeddings.tolist()
        )
        print("Knowledge stored in ChromaDB!")
    else:
        print("Existing ChromaDB knowledge loaded!")

    if FAISS_AVAILABLE:
        try:
            dimension = embeddings.shape[1]
            faiss_index = faiss.IndexFlatIP(dimension)
            faiss_index.add(embeddings)
            print("FAISS index created!")
        except Exception as error:
            faiss_index = None
            print("FAISS initialization failed:", error)

    initialized = True
    print("MarketAI Knowledge Base ready!")


# Retrieve relevant knowledge
def get_relevant_context(query):
    initialize_knowledge_base()

    results = collection.query(
        query_texts=[query],
        n_results=min(3, collection.count())
    )

    relevant_docs = results.get("documents", [[]])[0]

    if faiss_index is not None:
        query_embedding = generate_embeddings([query])

        distances, indices = faiss_index.search(
            query_embedding,
            min(3, len(documents))
        )

        for index in indices[0]:
            if index >= 0:
                relevant_docs.append(documents[index])

    relevant_docs = list(dict.fromkeys(relevant_docs))

    return "\n".join(relevant_docs)
