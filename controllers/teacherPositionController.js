const TeacherPosition = require("../models/TeacherPosition");

// GET /teacher-positions - Lấy tất cả vị trí công tác
const getTeacherPositions = async (req, res) => {
  try {
    const positions = await TeacherPosition.find({}).sort({
      createdAt: -1,
    });

    res.status(200).json({
      success: true,
      data: positions,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Lỗi khi lấy danh sách vị trí công tác",
      error: error.message,
    });
  }
};

// POST /teacher-positions - Tạo vị trí công tác mới
const createTeacherPosition = async (req, res) => {
  try {
    const { name, code, des } = req.body;

    // Validate required fields
    if (!name || !code) {
      return res.status(400).json({
        success: false,
        message: "Thiếu thông tin bắt buộc: name, code",
      });
    }

    // Kiểm tra code đã tồn tại chưa
    const existingPosition = await TeacherPosition.findOne({
      code,
      isDeleted: false,
    });

    if (existingPosition) {
      return res.status(400).json({
        success: false,
        message: "Mã vị trí công tác đã tồn tại",
      });
    }

    // Tạo position mới
    const newPosition = await TeacherPosition.create({
      name,
      code: code.toUpperCase(),
      des,
      isActive: true,
    });

    res.status(201).json({
      success: true,
      message: "Tạo vị trí công tác thành công",
      data: newPosition,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Lỗi khi tạo vị trí công tác",
      error: error.message,
    });
  }
};

module.exports = {
  getTeacherPositions,
  createTeacherPosition,
};
