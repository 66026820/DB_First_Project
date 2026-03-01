const exprees = require('express');
const app = exprees();
const pool = require('./mysqlib');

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

app.listen(3000, () => {
    console.log('localhost:3000');
});