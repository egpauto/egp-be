const CompanyProfile = require("../models/CompanyProfile");

exports.createCompanyProfileIntoDB = async (dataArray) => {
   
  try {
    // Ensure input is array
    if (!Array.isArray(dataArray)) {
      throw new Error("Data must be an array of objects");
    }

    // Get last orderNo
    const getLastCompanyProfile = await CompanyProfile.find()
      .sort({ _id: -1 })
      .limit(1);

    let lastOrderNo = getLastCompanyProfile[0]?.orderNo || 1000;

    const results = [];

    for (const data of dataArray) {
      // Increment for each item
      lastOrderNo += 1;

      const created = await CompanyProfile.create({
        ...data,
        orderNo: lastOrderNo,
      });

      results.push(created);
    }

    return results;
  } catch (error) {
    console.error(error);
    throw new Error("Error creating Company Profile: " + error.message);
  }
};


exports.getSingleCompanyProfileFromDB = async (email) => {
  try {
    const result = await CompanyProfile.findOne({egpEmail:email});
    return result;
  } catch (error) {
    console.log(error)
    throw new Error('Error fetching profile Information: ' + error.message);
  }
};