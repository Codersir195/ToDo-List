import express from 'express';
import { MongoClient, ObjectId } from 'mongodb';
import path from 'path';

// Middlewares 
const app = express();
const publicPath = path.resolve('public');
app.use(express.static(publicPath));
app.set('view engine', 'ejs');
app.use(express.urlencoded({ extended: true }))

// Connection of Database
const databaseName = "todo-list";
const collectionName = "tasks";
const url = "mongodb://localhost:27017";
const client = new MongoClient(url);

const connectDatabase = async () => {
    const connect = await client.connect();
    return await connect.db(databaseName);
}

// Routes
app.get("/", async (req, res) => {
    const database = await connectDatabase();
    const collection = database.collection(collectionName);
    const result = await collection.find().toArray();
    console.log(result)
    res.render('list', { result })
})

app.get("/add", (req, res) => {
    res.render('add')
})

// Add Tasks
app.post("/add", async (req, res) => {
    const database = await connectDatabase();
    const collection = database.collection(collectionName);
    const { title, description } = req.body;
    if (!title || !description) {
        res.redirect('/add')
        return false;
    } else {
        const result = collection.insertOne(req.body);
        res.redirect('/')
    }
    console.log(req.body);
})

// Delete One Task
app.get("/delete/:id", async (req, res) => {
    const database = await connectDatabase();
    const collection = database.collection(collectionName);
    const result = await collection.deleteOne({ _id: new ObjectId(req.params.id) });
    if (result) {
        res.redirect('/')
    } else {
        res.send('Some Error')
    }
})

// Delete Multipul Task
app.post("/multi-delete", async (req, res) => {
    const database = await connectDatabase();
    const collection = database.collection(collectionName);
    let selectedTask = undefined;
    if(Array.isArray(req.body.selectedTask)) {
        selectedTask = req.body.selectedTask.map((id) => new ObjectId(id))
    } else {
        selectedTask = [new ObjectId(req.body.selectedTask)]
    }
    const result = await collection.deleteMany({_id:{$in:selectedTask}})
    if (result) {
        res.redirect('/')
    } else {
        res.send('Some Error')
    }
})

// PreField Data Get API
app.get("/update/:id", async (req, res) => {
    const database = await connectDatabase();
    const collection = database.collection(collectionName);
    const result = await collection.findOne({ _id: new ObjectId(req.params.id)});
    console.log(result)
    if (result) {
        res.render('update',{result})
    } else {
        res.send('Some Error')
    }
})

// After Update Routes
app.post("/update/:id", async (req, res) => {
    const database = await connectDatabase();
    const collection = database.collection(collectionName);
    const filter = {_id:new ObjectId(req.params.id)}
    const updateData = {$set:{title:req.body.title, description:req.body.description}}
    const result = await collection.updateOne(filter,updateData);
    console.log(result)
    if (result) {
        res.redirect('/')
    } else {
        res.send('Some Error')
    }
})

const port = 5000 || 8000;
app.listen(port,()=>{
    console.log(`Server is Listen at PORT ${port}`);
});