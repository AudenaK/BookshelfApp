(() => {
  const LOCAL_STORAGE_KEY = "bookshelf_books_v1";

  const bookForm = document.getElementById("bookForm");
  const titleInput = document.getElementById("bookFormTitle");
  const authorInput = document.getElementById("bookFormAuthor");
  const yearInput = document.getElementById("bookFormYear");
  const isCompleteCheckbox = document.getElementById("bookFormIsComplete");
  const bookFormSubmit = document.getElementById("bookFormSubmit");

  const checkbox = document.getElementById("bookFormIsComplete");
  const submitBtn = document
    .getElementById("bookFormSubmit")
    .querySelector("span");

  checkbox.addEventListener("change", () => {
    submitBtn.textContent = checkbox.checked
      ? "Selesai dibaca"
      : "Belum selesai dibaca";
  });

  const searchForm = document.getElementById("searchBook");
  const searchTitleInput = document.getElementById("searchBookTitle");

  const incompleteList = document.getElementById("incompleteBookList");
  const completeList = document.getElementById("completeBookList");

  let books = [];

  function saveBooks() {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(books));
  }

  function loadBooks() {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) return [];
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
      return [];
    } catch (err) {
      console.error("Failed to parse books from localStorage:", err);
      return [];
    }
  }

  function generateId() {
    return Number(new Date());
  }

  function createBookElement(book) {
    const container = document.createElement("div");
    container.setAttribute("data-bookid", book.id);
    container.setAttribute("data-testid", "bookItem");

    const h3 = document.createElement("h3");
    h3.setAttribute("data-testid", "bookItemTitle");
    h3.textContent = book.title;

    const pAuthor = document.createElement("p");
    pAuthor.setAttribute("data-testid", "bookItemAuthor");
    pAuthor.textContent = `Penulis: ${book.author}`;

    const pYear = document.createElement("p");
    pYear.setAttribute("data-testid", "bookItemYear");
    pYear.textContent = `Tahun: ${book.year}`;

    const controls = document.createElement("div");

    const toggleBtn = document.createElement("button");
    toggleBtn.setAttribute("data-testid", "bookItemIsCompleteButton");
    toggleBtn.textContent = book.isComplete
      ? "Belum selesai dibaca"
      : "Selesai dibaca";
    toggleBtn.addEventListener("click", () => toggleBookComplete(book.id));

    const deleteBtn = document.createElement("button");
    deleteBtn.setAttribute("data-testid", "bookItemDeleteButton");
    deleteBtn.textContent = "Hapus Buku";
    deleteBtn.addEventListener("click", () => deleteBook(book.id));

    const editBtn = document.createElement("button");
    editBtn.setAttribute("data-testid", "bookItemEditButton");
    editBtn.textContent = "Edit Buku";
    editBtn.addEventListener("click", () => editBook(book.id));

    controls.appendChild(toggleBtn);
    controls.appendChild(deleteBtn);
    controls.appendChild(editBtn);

    container.appendChild(h3);
    container.appendChild(pAuthor);
    container.appendChild(pYear);
    container.appendChild(controls);

    return container;
  }

  function render(filterText = "") {
    incompleteList.innerHTML = "";
    completeList.innerHTML = "";

    const normalizedFilter = filterText.trim().toLowerCase();

    books.forEach((book) => {
      if (normalizedFilter) {
        if (!book.title.toLowerCase().includes(normalizedFilter)) return;
      }

      const el = createBookElement(book);
      if (book.isComplete) completeList.appendChild(el);
      else incompleteList.appendChild(el);
    });
  }

  function addBook({ title, author, year, isComplete }) {
    const book = {
      id: generateId(),
      title: String(title),
      author: String(author),
      year: Number(year),
      isComplete: Boolean(isComplete),
    };

    books.push(book);
    saveBooks();
    render(searchTitleInput.value || "");
  }

  function findBookIndexById(id) {
    return books.findIndex((b) => String(b.id) === String(id));
  }

  function deleteBook(id) {
    const idx = findBookIndexById(id);
    if (idx === -1) return;
    books.splice(idx, 1);
    saveBooks();
    render(searchTitleInput.value || "");
  }

  function toggleBookComplete(id) {
    const idx = findBookIndexById(id);
    if (idx === -1) return;
    books[idx].isComplete = !books[idx].isComplete;
    saveBooks();
    render(searchTitleInput.value || "");
  }

  function editBook(id) {
    const idx = findBookIndexById(id);
    if (idx === -1) return;

    const book = books[idx];

    const newTitle = prompt("Ubah judul buku:", book.title);
    if (newTitle === null) return; // batal
    const newAuthor = prompt("Ubah penulis buku:", book.author);
    if (newAuthor === null) return;
    const newYearRaw = prompt("Ubah tahun rilis (angka):", String(book.year));
    if (newYearRaw === null) return;
    const newYear = Number(newYearRaw);
    if (Number.isNaN(newYear)) {
      alert("Tahun tidak valid. Perubahan dibatalkan.");
      return;
    }
    const isCompleteConfirm = confirm(
      "Tandai sebagai sudah selesai dibaca? (OK = Ya, Batal = Tidak)"
    );

    book.title = String(newTitle);
    book.author = String(newAuthor);
    book.year = newYear;
    book.isComplete = Boolean(isCompleteConfirm);

    saveBooks();
    render(searchTitleInput.value || "");
  }

  bookForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const title = titleInput.value.trim();
    const author = authorInput.value.trim();
    const yearRaw = yearInput.value.trim();
    const isComplete = isCompleteCheckbox.checked;

    if (!title || !author || !yearRaw) {
      alert("Mohon lengkapi semua field (judul, penulis, tahun).");
      return;
    }

    const yearNum = Number(yearRaw);
    if (Number.isNaN(yearNum)) {
      alert("Tahun harus berupa angka.");
      return;
    }

    addBook({ title, author, year: yearNum, isComplete });

    bookForm.reset();
  });

  searchForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const q = searchTitleInput.value || "";
    render(q);
  });

  searchTitleInput.addEventListener("input", () => {
    render(searchTitleInput.value || "");
  });

  function init() {
    books = loadBooks();
    render();
  }

  init();

  window._bookshelf = {
    getAll: () => books.slice(),
    save: saveBooks,
    load: () => {
      books = loadBooks();
      render();
    },
  };
})();
