import app from "./app";
import config from "./config";
import { connectDB } from "./db";


const port = config.port;

const main = async () =>{

    connectDB();
    
    app.listen(port, () => {
        console.log(`Server is running on port: ${port}`);
    })
}

main()