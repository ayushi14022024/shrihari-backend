
'use strict';
const logger = require('../../../services/logger');
const log = new logger('adminjewellaryController').getChildLogger();
const dbService = require('../../../services/db/services');
const bcrypt = require('bcryptjs');
const jwtService = require('../../../services/jwt');
const responseHelper = require('../../../services/customResponse');
const adminDbHandler = dbService.Admin;
const config = require('../../../config/environments');
const { query } = require('express');
const jewellaryDbHandler = dbService.jewellary;

module.exports = {
  get_all_admin_jewellary: async (req, res) => {
  let responseData = {};
  try {
    const query = {};
    console.log(req.query, "query.........");

    const { jewellary_type, gender_type, metal_type, gold_purity } = req.query;

    if (jewellary_type) {
      const types = jewellary_type.split(','); // string -> array
      query.jewellary_type = { $in: types };
    }

    if (gender_type) {
      const genders = gender_type.split(',');
      query.gender_type = { $in: genders };
    }

    if (metal_type) {
      const metals = metal_type.split(',');
      query.metal_type = { $in: metals };
    }

    if (gold_purity) {
      const purities = gold_purity.split(',');
      query.gold_purity = { $in: purities };
    }

    let getjewellaryList = await jewellaryDbHandler.getjewellaryDetailsByQuery(
      query,
      { admin_password: 0 }
    );

    responseData.msg = "Data fetched successfully.";
    responseData.data = getjewellaryList;
    return responseHelper.success(res, responseData);
  } catch (error) {
    log.error('failed to fetch data with error::', error);
    responseData.msg = 'failed to fetch data';
    return responseHelper.error(res, responseData);
  }
}
,
 add_admin_jewellary: async (req, res) => {
  try {
    let responseData = {};

    let {
      jewellary_type,
      gender_type,
      metal_type,
      gold_purity,
      images,
      vedios 
    } = req.body;

       // ✅ Ensure arrays
    if (!Array.isArray(images)) {
      images = images ? [images] : [];
    }
    if (!Array.isArray(vedios)) {
      vedios = vedios ? [vedios] : [];
    }
    // ✅ Files se naye images/videos nikalo
    const addImages = req.files && req.files["images"]
      ? req.files["images"].map(file => file.path)
      : [];

    const addVedios = req.files && req.files["vedios"]
      ? req.files["vedios"].map(file => file.path)
      : [];

    // ✅ Final arrays (body URLs + uploaded files)
    const finalImages = [...images, ...addImages];
    const finalVedios = [...vedios, ...addVedios];

    // 🔴 Duplicate check (same jewellary_type + gender_type + metal_type)
    const existingJewellary = await jewellaryDbHandler.getjewellaryDetailsByQuery({
      jewellary_type: jewellary_type,
      gender_type: gender_type,
      metal_type: metal_type
    });

    if (existingJewellary.length > 0) {
      responseData.msg = "Jewellary already exists with same type, gender and metal.";
      return responseHelper.error(res, responseData);
    }

    // ✅ New record banaye
    const newjewellary = {
      jewellary_type,
      gender_type,
      metal_type,
      gold_purity: gold_purity || "",
       images:finalImages || [],
      vedios:finalVedios || []
    
    };

    const createdjewellary = await jewellaryDbHandler.createjewellary(newjewellary);

    if (!createdjewellary) {
      responseData.msg = "Failed to create jewellary.";
      return responseHelper.error(res, responseData);
    }

    log.info('Jewellary created in the database collection', createdjewellary);
    responseData.msg = "Jewellary created successfully.";
    responseData.data = createdjewellary;
    return responseHelper.success(res, responseData);

  } catch (error) {
    log.error('Failed to create jewellary with error:', error);
    let responseData = { msg: 'Failed to create jewellary.' };
    return responseHelper.error(res, responseData);
  }
},

    
    
    
    get_admin_single_jewellary: async (req, res) => {
        try {
            let responseData = {};
            const _id = req.params._id;
            const jewellary = await jewellaryDbHandler.getjewellaryDetailsById(_id);
            if (!jewellary) {
                responseData.msg = "No Such jewellary exists"
                return responseHelper.error(res, responseData);
            }
            responseData.msg = "Data Fetched Successfully.";
            responseData.data = jewellary;
            return responseHelper.success(res, responseData);
        } catch (error) {
            log.error('failed to fetch  jewellary data with error::', error);
            responseData.msg = 'failed to fetch jewellary data'
            return responseHelper.error(res, responseData);
        }
    },
update_admin_jewellary: async (req, res) => {

  try {
    log.info('Received request for update jewellary:', req.body);
    let responseData = {};
    const _id = req.params._id; // URL se id

    let {
      jewellary_type,
      gender_type,
      metal_type,
      gold_purity,
      images,
      vedios
    } = req.body;

     // ✅ Ensure arrays
    if (!Array.isArray(images)) {
      images = images ? [images] : [];
    }
    if (!Array.isArray(vedios)) {
      vedios = vedios ? [vedios] : [];
    }

    // ✅ Files se naye images/videos nikalo
    const uploadedImages = req.files && req.files["images"]
      ? req.files["images"].map(file => file.path)
      : [];

    const uploadedVedios = req.files && req.files["vedios"]
      ? req.files["vedios"].map(file => file.path)
      : [];

    // ✅ Final arrays (body URLs + uploaded files)
    const finalImages = [...images, ...uploadedImages];
    const finalVedios = [...vedios, ...uploadedVedios];

    // Update object banao (sirf wahi fields jo aaye hain)
    const updatejewellary = {
      jewellary_type,
      gender_type,
      metal_type,
     gold_purity: gold_purity || "",
        images:finalImages,
      vedios:finalVedios
    };
 
   

    // 🔴 Duplicate check (same jewellary_type + gender_type + metal_type)
    if (jewellary_type && gender_type && metal_type) {
      const existingJewellary = await jewellaryDbHandler.getjewellaryDetailsByQuery({
        jewellary_type: jewellary_type,
        gender_type: gender_type,
        metal_type: metal_type,
        _id: { $ne: _id } // apne aap ko exclude karo
      });

      if (existingJewellary.length > 0) {
        responseData.msg = "Jewellary already exists with same type, gender and metal.";
        return responseHelper.error(res, responseData);
      }
    }

    // Update karo
    const updatedjewellary = await jewellaryDbHandler.updatejewellaryDetailsById(_id, updatejewellary);

    if (!updatedjewellary) {
      responseData.msg = "jewellary not found";
      return responseHelper.error(res, responseData);
    }

    log.info('jewellary updated in the database collection', updatedjewellary);
    responseData.msg = "jewellary updated successfully.";
    responseData.data = updatedjewellary;
    return responseHelper.success(res, responseData);

  } catch (error) {
    log.error('Failed to update jewellary with error:', error);
    let responseData = { msg: 'Failed to update jewellary.' };
    return responseHelper.error(res, responseData);
  }
},


    delete_jewellary_Account : async (req,res) =>{
        let user = req.user;
        let id = req.params._id;
        log.info('Recieved request for Delete Account:', req.user);
        let responseData = {};
        try {
            let userData = await jewellaryDbHandler.getjewellaryDetailsById(id);
            if(!userData) {
                responseData.msg = `account does not exist.`;
                return responseHelper.error(res, responseData);
            }

            let accountDeleted = await jewellaryDbHandler.deletejewellaryById(id)
            if(!accountDeleted) {
                responseData.msg = `error while deleting the account.`;
                return responseHelper.error(res, responseData);
            }
    
            responseData.msg = `jewellary Deleted Sucessfully.`;
            return responseHelper.success(res, responseData);

        } catch (error) {
            log.error('failed to update with error::', error);
            responseData.msg = 'failed to update data';
            return responseHelper.error(res, responseData);
        }
    }
};