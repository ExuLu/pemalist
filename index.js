import express from 'express';
import bodyParser from 'body-parser';
import * as dotenv from 'dotenv';
import pg from 'pg';

dotenv.config();

const app = express();
const port = 3000;

const db = new pg.Client({
  user: 'postgres',
  password: process.env.DB_PASSWORD,
  port: 5432,
  host: 'localhost',
  database: 'permalist',
});
db.connect();

app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static('public'));

async function getItems() {
  const res = await db.query('SELECT * FROM items');
  const items = res.rows;

  return items;
}

async function addItem(item) {
  await db.query('INSERT INTO items (title) VALUES ($1)', [item]);
}

async function updateItem(id, title) {
  await db.query('UPDATE items SET title = $1 WHERE id = $2', [title, id]);
}

async function deleteItem(id) {
  await db.query('DELETE FROM items WHERE id = $1', [id]);
}

app.get('/', async (req, res) => {
  const items = await getItems();

  res.render('index.ejs', {
    listTitle: 'Today',
    listItems: items,
  });
});

app.post('/add', async (req, res) => {
  const item = req.body.newItem;
  await addItem(item);
  res.redirect('/');
});

app.post('/edit', async (req, res) => {
  const { updatedItemId, updatedItemTitle } = req.body;
  await updateItem(updatedItemId, updatedItemTitle);
  res.redirect('/');
});

app.post('/delete', async (req, res) => {
  const { deleteItemId } = req.body;
  await deleteItem(deleteItemId);
  res.redirect('/');
});

app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});
