import express from 'express';
import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
dotenv.config();

const app = express();

app.set('view engine', 'ejs');
app.use(express.static('public'));

//for Express to get values using POST method
app.use(express.urlencoded({extended:true}));

function createPool() {
    return mysql.createPool({
        host: process.env.DB_HOST,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_NAME,
        port: process.env.DB_PORT,
        connectionLimit: 10,
        waitForConnections: true
    });
}

let pool = createPool();

function isRecoverableDbError(err) {
    const recoverableCodes = ['ECONNRESET', 'PROTOCOL_CONNECTION_LOST', 'ETIMEDOUT', 'ECONNREFUSED'];
    return recoverableCodes.includes(err?.code);
}

async function resetPool() {
    try {
        await pool.end();
    } catch (endError) {
        console.error('Error closing database pool:', endError.message);
    }

    pool = createPool();
}

async function executeQuery(sql, params = [], retries = 1) {
    try {
        return await pool.query(sql, params);
    } catch (err) {
        console.error('Database query failed:', err.code || err.message);

        if (retries > 0 && isRecoverableDbError(err)) {
            await resetPool();
            return executeQuery(sql, params, retries - 1);
        }

        throw err;
    }
}

function renderDbError(res, view, viewData = {}) {
    return res.status(503).render(view, {
        ...viewData,
        dbError: 'The database connection was interrupted. This page will reload automatically when the connection is available again.'
    });
}

//routes
// app.get('/', (req, res) => {
//    //res.send('Hello Express app!')
//    res.render('index');
// });

const sqlStr = `SELECT quote, authorId, firstName, lastName, likes
                    FROM q_quotes 
                    NATURAL JOIN q_authors `;

app.get('/searchByKeyword', async (req, res) => {
    try {
        let userKeyword = req.query.keyword;

        let sql = `${sqlStr} WHERE quote LIKE ?`;
        let params = [`%${userKeyword}%`];
        const [rows] = await executeQuery(sql, params);
        res.render('results', {quotes: rows, keyword: userKeyword});
    } catch (err) {
        console.error('Error in /searchByKeyword:', err);
        renderDbError(res, 'results', {quotes: [], keyword: req.query.keyword || ''});
    }
});

app.get('/searchByAuthor', async (req, res) => {
    try {
        let authorId = req.query.authorId;

        let sql = `${sqlStr} WHERE authorId = ?`;
        let params = [authorId];
        const [rows] = await executeQuery(sql, params);
        res.render('results', {quotes: rows});
    } catch (err) {
        console.error('Error in /searchByAuthor:', err);
        renderDbError(res, 'results', {quotes: []});
    }
});

app.get('/searchByCategory', async (req, res) => {
    try {
        let category = req.query.category;

        let sql = `${sqlStr} WHERE category = ?`;
        let params = [category];
        const [rows] = await executeQuery(sql, params);
        res.render('results', {quotes: rows});
    } catch (err) {
        console.error('Error in /searchByCategory:', err);
        renderDbError(res, 'results', {quotes: []});
    }
});

app.get('/searchByLikes', async (req, res) => {
    try {
        let likesFrom = req.query.likesFrom;
        let likesTo = req.query.likesTo;

        let sql = `${sqlStr} WHERE likes BETWEEN ? AND ?`;
        let params = [likesFrom, likesTo];
        //console.log('Executing SQL:', sql, 'with params:', params);
        const [rows] = await executeQuery(sql, params);
        res.render('results', {quotes: rows});
    } catch (err) {
        console.error('Error in /searchByLikes:', err);
        renderDbError(res, 'results', {quotes: []});
    }
});


app.get('/', async (req, res) => {
    try {
        let sql = `SELECT authorId, firstName, lastName FROM q_authors ORDER BY lastName`;
        const [rows] = await executeQuery(sql);
        // res.render('index', {authors: rows});
        let sql_cat = `SELECT DISTINCT category FROM q_quotes ORDER BY category`;
        const [categoryRows] = await executeQuery(sql_cat);
        res.render('index', {authors: rows, categories: categoryRows});
    } catch (err) {
        console.error('Error in /:', err);
        renderDbError(res, 'index', {authors: []});
    }
});

app.get('/api/author/:id', async (req, res) => {
    try {
        let authorId = req.params.id;

        let sql = `SELECT * 
                    FROM q_authors 
                    WHERE authorId = ?`;
        let params = [authorId];
        const [rows] = await executeQuery(sql, params);
        res.send(rows);
    } catch (err) {
        console.error('Error in /api/author/:id:', err);
        res.status(503).json({error: 'Database connection unavailable. Please try again shortly.'});
    }
});

app.get("/dbTest", async(req, res) => {
   try {
        const [rows] = await executeQuery("SELECT CURDATE()");
        res.json({ok: true, rows});
    } catch (err) {
        console.error("Database error:", err);
        res.status(503).json({ok: false, error: 'Database error'});
    }
});//dbTest

app.listen(3000, ()=>{
    console.log("Express server running")
})
