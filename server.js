const exprees = require('express');
const app = exprees();
const pool = require('./mysqlib');
const cookie = require('cookie-parser');

app.use(cookie());

app.use(exprees.json());
app.use(exprees.urlencoded({ extended: true }));
app.set('view engine', 'ejs');

app.get('/', (req, res) => {
    const myname = req.query.name
    res.render('index', { name: myname });
});

app.get('/customers', async (req, res) => {
    const [row] = await pool.query('SELECT * FROM customers');
    res.json({ customers: row });
});

app.get('/customers/:customerNumber', async (req, res) => {
    const customerNumber = req.params.customerNumber;
    const cmd = 'SELECT * FROM customers WHERE customerNumber = ?'
    const [row] = await pool.query(cmd, [customerNumber]);
    //res.json({ customer: row[0] });
    res.render('customer', { customer: row[0] });
});

app.get('/login', (req, res) => {
    const _username = req.cookies?.username
    if (_username) {
        return res.redirect('/console')
    }

    res.render('login');
});

app.get('/logout', (req, res) => {
    res.clearCookie('username');
    res.redirect('/login');
});


app.post('/login', async (req, res) => {

    const { username, password } = req.body;
    const cmd = 'SELECT * FROM member WHERE username = ?';
    const [result] = await pool.query(cmd, [username]);
    if (!result || result.length === 0) {
        return res.render('login', { error: 'Username หรือ Password ไม่ถูกต้อง' });
    }
    const user = result[0];
    if (user.password !== password) {
        res.render('login', { error: 'Username หรือ Password ไม่ถูกต้อง' });
    } else {
        res.cookie('username', username)
        res.redirect('/console');
    }
});




app.get('/console', (req, res) => {
    const username = req.cookies?.username;
    if (!username) {
        return res.redirect('/login');
    }
    res.render('console');
});

app.get('/register', (req, res) => {
    const _username = req.cookies?.username;
    if (_username) {
        return res.redirect('/console');
    }
    res.render('register');
});

app.post('/register', async (req, res) => {
    const { username, password } = req.body;
    const cmd = 'INSERT INTO member (username, password) VALUES (?, ?)';
    await pool.query(cmd, [username, password]);
    res.redirect('/login');
});




app.listen(3000, () => {
    console.log('localhost:3000');
});