const Teacher = require("../models/Teacher");
const User = require("../models/User");
const { generateUniqueCode } = require("../utils/generateCode");

// GET /teachers - Lấy danh sách giáo viên với phân trang
const getTeachers = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    // Lấy danh sách teachers với populate user và positions
    const teachers = await Teacher.find({})
      .populate("userId", "name email phoneNumber address avatar")
      .populate("teacherPositionsId", "name code des")
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 });

    // Đếm tổng số teachers
    const total = await Teacher.countDocuments({});

    // Format dữ liệu trả về
    const formattedTeachers = teachers.map((teacher) => ({
      _id: teacher._id,
      code: teacher.code,
      name: teacher.userId?.name,
      email: teacher.userId?.email,
      phoneNumber: teacher.userId?.phoneNumber,
      address: teacher.userId?.address,
      avatar: teacher.userId?.avatar,
      isActive: teacher.isActive,
      positions: teacher.teacherPositionsId.map((pos) => ({
        name: pos.name,
        code: pos.code,
      })),
      degrees: teacher.degrees.map((deg) => ({
        type: deg.type,
        school: deg.school,
        major: deg.major,
        year: deg.year,
      })),
      startDate: teacher.startDate,
      endDate: teacher.endDate,
    }));

    res.status(200).json({
      success: true,
      data: formattedTeachers,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Lỗi khi lấy danh sách giáo viên",
      error: error.message,
    });
  }
};

// POST /teachers - Tạo giáo viên mới
const createTeacher = async (req, res) => {
  try {
    const {
      name,
      email,
      phoneNumber,
      address,
      identity,
      dob,
      avatar,
      startDate,
      teacherPositionsId,
      degrees,
    } = req.body;

    // Validate required fields
    if (!name || !email || !phoneNumber || !startDate) {
      return res.status(400).json({
        success: false,
        message:
          "Thiếu thông tin bắt buộc: name, email, phoneNumber, startDate",
      });
    }

    if (avatar) {
      const validFormats = [
        "data:image/jpeg",
        "data:image/jpg",
        "data:image/png",
        "data:image/webp",
      ];

      const isValidFormat = validFormats.some((format) =>
        avatar.startsWith(format)
      );

      if (!isValidFormat) {
        return res.status(400).json({
          success: false,
          message:
            "Định dạng ảnh không hợp lệ. Chỉ chấp nhận JPG, PNG, hoặc WebP",
        });
      }

      // Check file size (base64 length ≈ file size * 1.37)
      // 5MB = 5 * 1024 * 1024 * 1.37 ≈ 7,000,000 characters
      if (avatar.length > 7000000) {
        return res.status(400).json({
          success: false,
          message: "Kích thước ảnh quá lớn. Tối đa 5MB",
        });
      }
    }

    // Kiểm tra email đã tồn tại chưa
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "Email đã tồn tại trong hệ thống",
      });
    }

    // Tạo user mới
    const newUser = await User.create({
      name,
      email,
      phoneNumber,
      address,
      identity,
      dob,
      avatar,
      role: "TEACHER",
    });

    // Sinh mã giáo viên unique 10 chữ số
    const teacherCode = await generateUniqueCode(Teacher);

    // Tạo teacher mới
    const newTeacher = await Teacher.create({
      userId: newUser._id,
      code: teacherCode,
      startDate,
      teacherPositionsId: teacherPositionsId || [],
      degrees: degrees || [],
      isActive: true,
    });

    // Populate để trả về đầy đủ thông tin
    const populatedTeacher = await Teacher.findById(newTeacher._id)
      .populate("userId", "name email phoneNumber address")
      .populate("teacherPositionsId", "name code");

    res.status(201).json({
      success: true,
      message: "Tạo giáo viên thành công",
      data: populatedTeacher,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Lỗi khi tạo giáo viên",
      error: error.message,
    });
  }
};

module.exports = {
  getTeachers,
  createTeacher,
};
