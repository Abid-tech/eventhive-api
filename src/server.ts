/// <reference path="./types/index.d.ts" />
import app from "./app"
import { initDB } from "./config/db"
import config from "./config/env"


const port = config.PORT


const main = ()=>{
    app.listen(port, () => {
        console.log(`App listening on port ${port}`)
    })
    initDB()
}


main()
