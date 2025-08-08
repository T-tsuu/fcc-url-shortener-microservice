require('dotenv').config();
const express = require('express');
const cors = require('cors');
const app = express();
const mongoose = require('mongoose');
const dns = require('dns');
const urlparser = require('url');

mongoose.connect(process.env.MONGO_URI, { dbName: 'urlshortner', useNewUrlParser: true, useUnifiedTopology: true });
const urlsSchema = new mongoose.Schema(
  {
    url: String,
    short_url: Number
  }
)
let Urls = mongoose.model('Urls', urlsSchema);

// Basic Configuration
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({extended: true}));

app.use('/public', express.static(`${process.cwd()}/public`));

app.get('/', function(req, res) {
  res.sendFile(process.cwd() + '/views/index.html');
});

// Your first API endpoint

app.post('/api/shorturl', function(req, res) {
  console.log(req.body);
  const url = req.body.url;
  const dnslookup = dns.lookup(urlparser.parse(url).hostname, async (err, address) => {
    if (!address) {
      res.json({error: "Invalid URL"})
    } else {
      const urlCount = await Urls.countDocuments({});
      const urlDoc = {
        url,
        short_url: urlCount
      }

      const result = await Urls.create(urlDoc);
      console.log(result);
      res.json({original_url: url, short_url: urlCount});
    }
  })
});

app.get("/api/shorturl/:shorturl", async function (req, res) {
  const shorturl = req.params.shorturl;
  const urlDoc = await Urls.findOne({short_url: +shorturl})
  if (urlDoc) {
    res.redirect(urlDoc.url);
  } else {
    res.status(404).json({ error: 'No short URL found for given input' });
  }
});


app.listen(port, function() {
  console.log(`Listening on port ${port}`);
});
