import app from "./app";
import config from "./config/env";
import { connectDB } from "./config/db";


const port = config.port;

const main = async () =>{

    connectDB();
    
    app.listen(port, () => {
        console.log(`Server is running on port: ${port}`);
    })
}

main()