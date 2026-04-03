import express from 'express';
import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
dotenv.config();

const app = express();

app.set('view engine', 'ejs');
app.use(express.static('public'));

//for Express to get values using POST method
app.use(express.urlencoded({extended:true}));

//setting up database connection pool
const pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    port: process.env.DB_PORT,
    connectionLimit: 10,
    waitForConnections: true
});

//routes
// app.get('/', (req, res) => {
//    //res.send('Hello Express app!')
//    res.render('index');
// });

app.get('/searchByKeyword', async (req, res) => {
    let userKeyword = req.query.keyword;
    // console.log("User keyword: " + userKeyword);
    // let sql = `SELECT quote, authorId, firstName, lastName 
    //             FROM q_quotes 
    //             NATURAL JOIN q_authors 
    //             WHERE quote LIKE '%${userKeyword}%'`;
    // console.log("SQL: " + sql); 
    // const [rows] = await pool.query(sql);

    let sql = `SELECT quote, authorId, firstName, lastName 
                FROM q_quotes 
                NATURAL JOIN q_authors 
                WHERE quote LIKE ?`;
    let params = [`%${userKeyword}%`];
    const [rows] = await pool.query(sql, params);
    // res.send(rows);
    res.render('results', {quotes: rows, keyword: userKeyword});
    // res.send('Results coming soon!');
});

app.get('/searchByAuthor', async (req, res) => {
    let authorId = req.query.authorId;

    let sql = `SELECT quote, authorId, firstName, lastName 
                FROM q_quotes 
                NATURAL JOIN q_authors 
                WHERE authorId = ?`;
    let params = [authorId];
    const [rows] = await pool.query(sql, params);
    res.render('results', {quotes: rows});
});

app.get('/', async (req, res) => {
    let sql = `SELECT authorId, firstName, lastName FROM q_authors ORDER BY lastName`;
    const [rows] = await pool.query(sql);
    res.render('index', {'authors': rows});
});

app.get('/api/author/:id', async (req, res) => {
    let authorId = req.params.id;

    let sql = `SELECT * 
                FROM q_authors 
                WHERE authorId = ?`;
    let params = [authorId];
    const [rows] = await pool.query(sql, params);
    res.send(rows);
});

app.get("/dbTest", async(req, res) => {
   try {
        const [rows] = await pool.query("SELECT CURDATE()");
        res.send(rows);
    } catch (err) {
        console.error("Database error:", err);
        res.status(500).send("Database error");
    }
});//dbTest

app.listen(3000, ()=>{
    console.log("Express server running")
})