require("dotenv").config();

const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

//Calling the text files
const largeFile = path.join(__dirname, "files", "large.txt");
const copyFile = path.join(__dirname, "files", "copy.txt");

//Stream-based file reading

app.get("/read-stream", (req, res) => {
    const readStream = fs.createReadStream(largeFile, {
        encoding : "utf-8",
    });

    readStream.on("data", (chunk) => {
        res.write(chunk);
    });

    readStream.on("end", () => {
        res.end("\n\n--- File Read Completed---");
    });

    readStream.on("error", (err) => {
        res.status(500).send("Error reading file");
    });
});

//Pipe-based file copying
app.get("/copy-file", (req, res) => {
    const readStream = fs.createReadStream(largeFile);
    const writeStream = fs.createWriteStream(copyFile);

    readStream.pipe(writeStream);

    writeStream.on("finish", () => {
        res.send("File copied successfully using streams & pipe");
    });
});

//File Stats Display
app.get("/file-stats", (req, res) => {
    fs.stat(largeFile, (err, stats) => {
        if(err){
            return res.status(500).send("Unable to fetch file status");
        }

        res.json({
            fileSize : stats.size + "bytes",
            isFile : stats.isFile(),
            createdAt : stats.birthtime,
            modifiedAt : stats.mtime,
        });
    });
});

//File Change Detection
fs.watch(largeFile, (eventType, filename) => {
    if(filename){
        console.log(`File changed ${filename} | Event : ${eventType}`);
    }
});

app.get("/", (req, res) => {
    res.send(`Node.js File Handling Assignment in Running`);
});

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});