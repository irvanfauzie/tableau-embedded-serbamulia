import e from "express"
import { embedByInput, embedByParams, embedByParamsFinancialModel, embedByParamsLimitedV3, embedByParamsV5 } from "../controllers";

const setRouter = (app:e.Express) => {

    const router = e.Router();

    router.get("/params",embedByParams)
    // router.get("/params/limited/v1",embedByParamsLimitedV1) // disabled
    // router.get("/params/limited/v2",embedByParamsLimitedV2) // disabled
    router.get("/params/limited/v3",embedByParamsLimitedV3)
    router.get("/params/limited/portal",embedByParamsLimitedV3)
    router.get("/v5",embedByParamsV5)
    router.get("/input",embedByInput)
    router.get("/financialmodel/params",embedByParamsFinancialModel)

    app.use("/embed", router)
    
}

export default setRouter