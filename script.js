let db;
const dbName = "MyDB";
const tableName = "MyTable";


const request = indexedDB.open(dbName, 1);

request.onupgradeneeded = function (event) {
  db = event.target.result;

  if (!db.objectStoreNames.contains(tableName)) {
    db.createObjectStore(tableName, { keyPath: "key" });
  }
};

request.onsuccess = function (event) {
  db = event.target.result;
  updateTable();
};

request.onerror = function (event) {
  console.error("Ошибка IndexedDB:", event.target.error);
};


function updateTable() {
  const tbody = document.getElementById("tableBody");
  tbody.innerHTML = "";

  const transaction = db.transaction([tableName], "readonly");
  const store = transaction.objectStore(tableName);

  const request = store.getAll();

  request.onsuccess = function () {
    const data = request.result;

    data.forEach(item => {
      const row = document.createElement("tr");

      
      const keyCell = document.createElement("td");
      keyCell.textContent = item.key;

      const valueCell = document.createElement("td");
      valueCell.textContent = item.value;
      valueCell.contentEditable = true;
      valueCell.id = "val_" + item.key;

      const changeCell = document.createElement("td");
      changeCell.innerHTML =
        `<span class="action" onclick='updateItem("${item.key}")'>Изменить</span>`;

      const deleteCell = document.createElement("td");
      deleteCell.innerHTML =
        `<span class="action" onclick='deleteItem("${item.key}")'>Удалить</span>`;

      row.appendChild(keyCell);
      row.appendChild(valueCell);
      row.appendChild(changeCell);
      row.appendChild(deleteCell);

      tbody.appendChild(row);
    });
  };
}


function saveItem() {
  const key = document.getElementById("keyInput").value.trim();
  const value = document.getElementById("valueInput").value.trim();

  if (!key || !value) return;

  const transaction = db.transaction([tableName], "readwrite");
  const store = transaction.objectStore(tableName);

  store.add({ key, value });

  transaction.oncomplete = () => {
    alert("Запись успешно добавлена");
    updateTable();
  };
}


function updateItem(key) {
  const newValue = document.getElementById("val_" + key).textContent;

  const transaction = db.transaction([tableName], "readwrite");
  const store = transaction.objectStore(tableName);

  store.put({ key, value: newValue });

  transaction.oncomplete = () => {
    alert("Запись успешно обновлена");
    updateTable();
  };
}


function deleteItem(key) {
  const transaction = db.transaction([tableName], "readwrite");
  const store = transaction.objectStore(tableName);

  store.delete(key);

  transaction.oncomplete = () => {
    alert("Запись успешно удалена");
    updateTable();
  };
}
