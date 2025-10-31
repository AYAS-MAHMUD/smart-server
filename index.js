const express = require("express");
const cors = require("cors");
const app = express();
const port = process.env.PORT || 3000;

// Connet mongoDB
const { MongoClient, ServerApiVersion, ObjectId } = require("mongodb");
const uri =
  "mongodb+srv://SmartDbUser:ne2Y5YsWrQB5TYwP@cluster0.fqjmyg3.mongodb.net/?appName=Cluster0";
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});

// middleware
app.use(cors());
app.use(express.json());

// By default code
app.get("/", (req, res) => {
  res.send("Hello world 30000");
});

async function run() {
  try {
    await client.connect();

    const db = client.db("smart_db");
    const productsCollection = db.collection("products");
    const bidsCollection = db.collection("bids");

    //POST DATA
    app.post("/products", async (req, res) => {
      const newProducts = req.body;
      const result = await productsCollection.insertOne(newProducts);
      res.send(result);
    });

    // DELETE DATA
    app.delete("/products/:id", async (req, res) => {
      const id = req.params.id;
      const query = { _id: new ObjectId(id) };
      const result = await productsCollection.deleteOne(query);
      res.send(result);
    });

    // UPDATE DATA
    app.patch("/products/:id", async (req, res) => {
      const id = req.params.id;
      const updatedProduct = req.body;
      const query = { _id: new ObjectId(id) };
      const update = {
        $set: {
          name: updatedProduct.name,
          price: updatedProduct.price,
        },
      };

      const options = {};
      const result = await productsCollection.updateOne(query, update, options);
      res.send(result);
    });

    // GET DATA FROM MONGODB
    app.get("/products", async (req, res) => {
      const productFields = { title: 1, price: 1, category: 1 };
      //   const cursor = productsCollection.find().sort({ price_min: 1 }).skip(2).limit(5).project(productFields);

      //   console.log(req.query);
      // get data via email
      const email = req.query.email;
      const query = {};
      if (email) {
        query.email = email;
      }

      const cursor = productsCollection.find(query);

      const result = await cursor.toArray();
      res.send(result);
    });

    //   GET SINGLE DATA FROM DATABASE
    app.get("/products/:id", async (req, res) => {
      const id = req.params.id;
      const query = { _id: new ObjectId(id) };
      const result = await productsCollection.findOne(query);
      res.send(result);
    });

    // Bids related api
    // GET DATA FROM DB
    app.get("/bids", async (req, res) => {
      const cursor = bidsCollection.find();
      const result = await cursor.toArray();
      res.send(result);
    });
    
    // POST DATA IN DB
    app.post('/bids',async(req,res)=>{
        const newBid = req.body;
        const result = await bidsCollection.insertOne(newBid);
        res.send(result);
    })

    await client.db("admin").command({ ping: 1 });
    console.log(
      "Pinged your deployment. You successfully connected to MongoDB!"
    );
  } finally {
  }
}
run().catch(console.dir);

app.listen(port, () => {
  console.log("Smart server is running");
});
