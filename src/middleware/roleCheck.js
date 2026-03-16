export const isCitizen = (req, res, next) => {
  if (req.user.userType !== 'citizen') {
    return res.status(403).json({
      success: false,
      message: 'This action is only for citizens'
    });
  }
  next();
};

export const isAuthority = (req, res, next) => {
  if (req.user.userType !== 'authority') {
    return res.status(403).json({
      success: false,
      message: 'This action is only for authorities'
    });
  }
  next();
};

export const isAdmin = (req, res, next) => {
  if (req.user.userType !== 'admin') {
    return res.status(403).json({
      success: false,
      message: 'This action is only for admins'
    });
  }
  next();
};

export const isSameUser = (req, res, next) => {
  if (req.user.id !== req.params.id && req.user.userType !== 'admin') {
    return res.status(403).json({
      success: false,
      message: 'You can only access your own data'
    });
  }
  next();
};