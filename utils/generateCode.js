/**
 * Sinh mã ngẫu nhiên 10 chữ số unique
 * @param {Model} Model - Mongoose model để kiểm tra unique
 * @param {string} field - Tên trường cần kiểm tra (mặc định 'code')
 * @returns {Promise<string>} - Mã 10 chữ số unique
 */
const generateUniqueCode = async (Model, field = "code") => {
  let code;
  let isUnique = false;

  while (!isUnique) {
    // Sinh 10 chữ số ngẫu nhiên
    code = Math.floor(1000000000 + Math.random() * 9000000000).toString();

    // Kiểm tra xem code đã tồn tại chưa
    const existingDoc = await Model.findOne({ [field]: code });

    if (!existingDoc) {
      isUnique = true;
    }
  }

  return code;
};

module.exports = { generateUniqueCode };
