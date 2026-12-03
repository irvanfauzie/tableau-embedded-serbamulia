import jwt from "jsonwebtoken";
import { v4 as uuidv4 } from "uuid";
import {
  TableauEmbedV1,
  TableauEmbedV2,
  TableauEmbedV3,
  TableauEmbedMaster,
} from "../models";
import { Op } from "sequelize";
import _ from "lodash";
import * as dotenv from "dotenv";

dotenv.config();

/* jwt setup*/

const secret = process.env.SECRET as string;
const secretId = process.env.SECRET_ID as string;
const clientId = process.env.CLIENT_ID as string;

if (!secret || !secretId || !clientId) {
  throw new Error(
    "Missing required env vars: SECRET, SECRET_ID, CLIENT_ID must all be set in .env"
  );
}

const scopes = ["tableau:views:embed", "tableau:views:embed_authoring"];
const userId = "tableau.viewer1@serbamulia.co.id";
const tokenExpiryInMinutes = 10; // Max of 10 minutes.

const userAttributes = {
  //  User attributes are optional.
  //  Add entries to this dictionary if desired.
  //  "[User Attribute Name]": "[User Attribute Value]",
};

// #TOL or Tableau server name. SSL is highly recommeded
const tableauservername = process.env.TABLEAU_SERVER_NAME ?? "https://prod-apsoutheast-b.online.tableau.com/";

// #public facing url from TOL/ Tableau server
const viz_dash_url =
  tableauservername + "t/serbamuliagroup/views/DashboardSMFVersion2/Dashboard1";

const header = {
  alg: "HS256",
  typ: "JWT",
  kid: secretId,
  iss: clientId,
};

export const embedByInput = (req: any, res: any) => {
  const data = {
    jti: uuidv4(),
    aud: "tableau",
    sub: userId,
    // url: viz_dash_url,
    scp: scopes,
    exp: Math.floor(Date.now() / 1000) + tokenExpiryInMinutes * 60,
    ...userAttributes,
  };
  const token = jwt.sign(data, secret, { header });
  console.log(token);
  res.render("index-input", {
    token: token,
    url: viz_dash_url,
  });
};

export const embedByParams = (req: any, res: any) => {
  const data = {
    jti: uuidv4(),
    aud: "tableau",
    sub: userId,
    // url: viz_dash_url,
    scp: scopes,
    exp: Math.floor(Date.now() / 1000) + tokenExpiryInMinutes * 60,
    ...userAttributes,
  };
  const token = jwt.sign(data, secret, { header });
  console.log(token);
  res.render("index-params", {
    token: token,
    url: req.query.url,
  });
};

export const embedByParamsLimitedV1 = async (req: any, res: any) => {
  try {
    const data = {
      jti: uuidv4(),
      aud: "tableau",
      sub: userId,
      // url: viz_dash_url,
      scp: scopes,
      exp: Math.floor(Date.now() / 1000) + tokenExpiryInMinutes * 60,
      ...userAttributes,
    };
    const token = jwt.sign(data, secret, { header });
    console.log("embedByParamsLimitedV1 token: ", token);
    const tableauEmbedDataFromDbV1 = await TableauEmbedV1.findAll();
    console.log(
      "tableauEmbedDataFromDbV1 data from db: ",
      tableauEmbedDataFromDbV1
    );

    const checkEmployeeId =
      tableauEmbedDataFromDbV1[0].dataValues.j_employee_id.some(
        (item: number) => item === parseInt(req.query.employeeId)
      );
    const checkEmployeeNik =
      tableauEmbedDataFromDbV1[0].dataValues.j_employee_nik.some(
        (item: string) => item === req.query.employeeNik
      );
    const checkEmbedUrl = (embedUrl: string) =>
      tableauEmbedDataFromDbV1[0].dataValues.c_embed === embedUrl
        ? embedUrl
        : tableauEmbedDataFromDbV1[0].dataValues.c_embed;

    if (checkEmployeeId || checkEmployeeNik) {
      res.render("index-params", {
        token: token,
        url: checkEmbedUrl(req.query.url),
      });
    } else {
      res.render("404", {
        // token: token,
        // url: req.query.url,
      });
    }
  } catch (e) {
    res.render("404", {
      // token: token,
      // url: req.query.url,
    });
  }
};
export const embedByParamsLimitedV2 = async (req: any, res: any) => {
  try {
    const data = {
      jti: uuidv4(),
      aud: "tableau",
      sub: userId,
      // url: viz_dash_url,
      scp: scopes,
      exp: Math.floor(Date.now() / 1000) + tokenExpiryInMinutes * 60,
      ...userAttributes,
    };
    const token = jwt.sign(data, secret, { header });
    console.log("embedByParamsLimitedV2 token: ", token);
    const tableauEmbedDataFromDbV2 = await TableauEmbedV2.findOne({
      where: {
        [Op.or]: [
          {
            n_employee_id: parseInt(req.query.employeeId) ?? null,
          },
          {
            c_employee_nik: req.query.employeeNik ?? null,
          },
        ],
      },
    });
    console.log(
      "tableauEmbedDataFromDbV2 data from db: ",
      tableauEmbedDataFromDbV2
    );

    if (!_.isNil(tableauEmbedDataFromDbV2)) {
      res.render("index-params", {
        token: token,
        url: tableauEmbedDataFromDbV2.dataValues.j_embed[
          parseInt(req.query.index)
        ],
      });
    } else {
      res.render("404", {
        // token: token,
        // url: req.query.url,
      });
    }
  } catch (e) {
    res.render("404", {
      // token: token,
      // url: req.query.url,
    });
  }
};
export const embedByParamsLimitedV3 = async (req: any, res: any) => {
  try {
    const employeeId = req.query.employeeId;
    const employeeNik = req.query.employeeNik;

    if (
      _.isNil(employeeId) ||
      employeeId === "" ||
      _.isNil(employeeNik) ||
      employeeNik === ""
    ) {
      res.render("404", {
        // token: token,
        // url: req.query.url,
      });
      return;
    }

    const data = {
      jti: uuidv4(),
      aud: "tableau",
      sub: userId,
      // url: viz_dash_url,
      scp: scopes,
      exp: Math.floor(Date.now() / 1000) + tokenExpiryInMinutes * 60,
      ...userAttributes,
    };
    const token = jwt.sign(data, secret, { header });
    console.log("embedByDropdown token: ", token);
    // Both employeeId AND employeeNik must match the SAME row.
    const tableauEmbedDataFromDbV3 = await TableauEmbedV3.findOne({
      where: {
        n_employee_id: parseInt(employeeId),
        c_employee_nik: employeeNik,
      },
    });
    console.log(
      "tableauEmbedDataFromDbV3 data from db: ",
      tableauEmbedDataFromDbV3
    );

    const tableauEmbedDataFromMasterAll = await TableauEmbedMaster.findAll({
      where: {
        n_id: {
          [Op.in]: tableauEmbedDataFromDbV3?.dataValues.j_embed_id,
        },
        c_status: 'ACTIVE'
      },
      order: [['c_title', 'ASC']],
    });
    console.log(
      "tableauEmbedDataFromMasterAll data from db: ",
      tableauEmbedDataFromMasterAll
    );

    if (!_.isNil(tableauEmbedDataFromDbV3)) {
      res.render("index-dropdown", {
        token: token,
		pathUrl: process.env.PATH_URL,
		parentUrl: process.env.PARENT_URL,
        master: JSON.stringify(
          tableauEmbedDataFromMasterAll?.map((item1) =>
            tableauEmbedDataFromMasterAll?.map((item2) => {
              if (item1.dataValues.c_group === item2.dataValues.c_group) {
                return {
                  group: item1.dataValues.c_group,
                  items: {
                    ...item2.dataValues,
                  },
                };
              }
            }).filter(Boolean)
          ).filter(Boolean)
        ),
      });
    } else {
      res.render("404", {
        // token: token,
        // url: req.query.url,
      });
    }
  } catch (e) {
    res.render("404", {
      // token: token,
      // url: req.query.url,
    });
  }
};

export const embedByParamsV5 = async (req: any, res: any) => {
  try {
    const url = req.query.url;
    const employeeId = req.query.employeeId;
    const employeeNik = req.query.employeeNik;

    if (
      _.isNil(url) ||
      url === "" ||
      _.isNil(employeeId) ||
      employeeId === "" ||
      _.isNil(employeeNik) ||
      employeeNik === ""
    ) {
      res.render("404", {
        // token: token,
        // url: req.query.url,
      });
      return;
    }

    // Employee must have an access-list row in v3, matched by BOTH employeeId AND employeeNik...
    const tableauEmbedDataFromDbV3 = await TableauEmbedV3.findOne({
      where: {
        n_employee_id: parseInt(employeeId),
        c_employee_nik: employeeNik,
      },
    });
    console.log(
      "embedByParamsV5 tableauEmbedDataFromDbV3 data from db: ",
      tableauEmbedDataFromDbV3
    );

    if (_.isNil(tableauEmbedDataFromDbV3)) {
      res.render("404", {
        // token: token,
        // url: req.query.url,
      });
      return;
    }

    // ...and the requested 'url' must be one of the embeds listed for that employee
    // (n_id from v3's j_embed_id) AND still ACTIVE in the master catalog.
    const tableauEmbedDataFromMaster = await TableauEmbedMaster.findOne({
      where: {
        n_id: {
          [Op.in]: tableauEmbedDataFromDbV3.dataValues.j_embed_id,
        },
        c_embed: url,
        c_status: "ACTIVE",
      },
    });
    console.log(
      "embedByParamsV5 tableauEmbedDataFromMaster data from db: ",
      tableauEmbedDataFromMaster
    );

    if (_.isNil(tableauEmbedDataFromMaster)) {
      res.render("404", {
        // token: token,
        // url: req.query.url,
      });
      return;
    }

    const data = {
      jti: uuidv4(),
      aud: "tableau",
      sub: userId,
      // url: viz_dash_url,
      scp: scopes,
      exp: Math.floor(Date.now() / 1000) + tokenExpiryInMinutes * 60,
      ...userAttributes,
    };
    const token = jwt.sign(data, secret, { header });
    console.log("embedByParamsV5 token: ", token);

    res.render("index-fullscreen", {
      token: token,
      pathUrl: process.env.PATH_URL,
      url: url,
    });
  } catch (e) {
    res.render("404", {
      // token: token,
      // url: req.query.url,
    });
  }
};

export const embedByParamsFinancialModel = async (req: any, res: any) => {
  try {
    const data = {
      jti: uuidv4(),
      aud: "tableau",
      sub: userId,
      // url: viz_dash_url,
      scp: scopes,
      exp: Math.floor(Date.now() / 1000) + tokenExpiryInMinutes * 60,
      ...userAttributes,
    };
    const token = jwt.sign(data, secret, { header });
    console.log("embedByDropdown token: ", token);
    const tableauEmbedDataFromDbV3 = await TableauEmbedV3.findOne({
      where: {
        [Op.or]: [
          {
            n_employee_id: parseInt(req.query.employeeId ?? 0) ?? null,
          },
          {
            c_employee_nik: req.query.employeeNik ?? "",
          },
        ],
      },
    });
    console.log(
      "tableauEmbedDataFromDbV3 data from db: ",
      tableauEmbedDataFromDbV3
    );

    const tableauEmbedDataFromMasterAll = await TableauEmbedMaster.findAll({
      where: {
        n_id: {
          [Op.in]: tableauEmbedDataFromDbV3?.dataValues.j_embed_id,
        },
      },
    });
    console.log(
      "tableauEmbedDataFromMasterAll data from db: ",
      tableauEmbedDataFromMasterAll
    );

    if (!_.isNil(tableauEmbedDataFromDbV3)) {
      res.render("index-simulation", {
        token: token,
        pathUrl: process.env.PATH_URL,
        master: JSON.stringify(
          tableauEmbedDataFromMasterAll?.map((item1) =>
            tableauEmbedDataFromMasterAll?.map((item2) => {
              if (item1.dataValues.c_group === item2.dataValues.c_group) {
                return {
                  group: item1.dataValues.c_group,
                  items: {
                    ...item2.dataValues,
                  },
                };
              }
            }).filter(Boolean)
          ).filter(Boolean)
        ),
      });
    } else {
      res.render("404", {
        // token: token,
        // url: req.query.url,
      });
    }
  } catch (e) {
    res.render("404", {
      // token: token,
      // url: req.query.url,
    });
  }
};
