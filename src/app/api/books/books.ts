type SaveBookResponse = {
  id: number;
  title: string;
  author: string;
  date: string;
  imageUrl: string;
  userId: string;
};

type GoogleBook = {
  id: string;
  title: string;
  authors: string[];
  coverUrl?: string;
};

export const saveBook = async (
  book: {
    title: string;
    author: string;
    date: string;
    imageUrl: string;
    userId: string;
  },
  bookId?: string
): Promise<SaveBookResponse> => {
  if (!book.title || !book.author || !book.date || !book.userId) {
    throw new Error(
      "🚨 Missing required fields: title, author, date, or userId"
    );
  }

  const method = bookId ? "PATCH" : "POST";
  const url = bookId ? `/api/books/${bookId}` : "/api/books";

  try {
    const response = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(book),
    });

    if (!response.ok) {
      const text = await response.text();
      console.error(`❌ API responded with status ${response.status}`);
      console.error("❌ API Response Body:", text);
      throw new Error(`API error: ${text}`);
    }

    return await response.json();
  } catch (error) {
    console.error("❌ Error in saveBook:", error);
    throw new Error(
      error instanceof Error ? error.message : "Unknown error in saveBook"
    );
  }
};

export const searchBooks = async (query: string): Promise<GoogleBook[]> => {
  const response = await fetch(
    `https://openlibrary.org/search.json?title=${encodeURIComponent(query.trim())}&limit=10&fields=key,title,author_name,cover_i`
  );

  if (!response.ok) {
    throw new Error("Error fetching books");
  }

  const data = await response.json();

  return (data.docs || []).map((doc: {
    key: string;
    title: string;
    author_name?: string[];
    cover_i?: number;
  }) => ({
    id: doc.key,
    title: doc.title,
    authors: doc.author_name || [],
    coverUrl: doc.cover_i
      ? `https://covers.openlibrary.org/b/id/${doc.cover_i}-M.jpg`
      : undefined,
  }));
};
