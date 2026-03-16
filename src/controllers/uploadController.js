// @desc    Get contact information
// @route   GET /api/contact
// @access  Public
export const getContactInfo = async (req, res) => {
  try {
    res.json({
      success: true,
      data: {
        helpline: '022-1234-5678',
        wardOffice: '022-8765-4321',
        email: 'help@nmmc.gov.in',
        address: 'NMMC Headquarters, Navi Mumbai',
        hours: 'Monday-Friday, 10:00 AM - 5:00 PM'
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get emergency numbers
// @route   GET /api/emergency
// @access  Public
export const getEmergencyNumbers = async (req, res) => {
  try {
    res.json({
      success: true,
      data: {
        police: '100',
        ambulance: '102',
        fire: '101',
        womenHelpline: '1091',
        hospital: '022-9876-5432',
        disasterManagement: '108'
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get help content
// @route   GET /api/help
// @access  Public
export const getHelpContent = async (req, res) => {
  try {
    res.json({
      success: true,
      data: {
        title: 'Help & Support',
        content: [
          'Welcome to C.S.I.R. Help Center. Here you\'ll find comprehensive guides and support.',
          'For citizens: Step-by-step guides on reporting issues, tracking complaints, and providing feedback.',
          'For authorities: Documentation on managing complaints, updating statuses, and generating reports.',
          'Contact support at support@csir.nmmc.gov.in or call 022-1234-5678.'
        ]
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get privacy policy
// @route   GET /api/privacy
// @access  Public
export const getPrivacyPolicy = async (req, res) => {
  try {
    res.json({
      success: true,
      data: {
        title: 'Privacy Policy',
        content: [
          'At C.S.I.R., we take your privacy seriously.',
          'Information Collection: We collect personal information that you voluntarily provide.',
          'Use of Information: We use information to create and manage your account, deliver services.',
          'Data Security: We implement appropriate security measures.',
          'Your Rights: You have the right to access, correct, update, or request deletion.'
        ]
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get terms of use
// @route   GET /api/terms
// @access  Public
export const getTermsOfUse = async (req, res) => {
  try {
    res.json({
      success: true,
      data: {
        title: 'Terms of Use',
        content: [
          'Acceptance of Terms: By accessing and using C.S.I.R., you agree to these terms.',
          'User Accounts: You are responsible for maintaining confidentiality.',
          'User Responsibilities: Provide accurate information, do not misuse the system.',
          'Prohibited Activities: Do not use for unlawful purposes.',
          'Modifications: We reserve the right to modify these terms.'
        ]
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get disclaimer
// @route   GET /api/disclaimer
// @access  Public
export const getDisclaimer = async (req, res) => {
  try {
    res.json({
      success: true,
      data: {
        title: 'Disclaimer',
        content: [
          'The information provided is for general informational purposes only.',
          'Any reliance you place on such information is strictly at your own risk.',
          'Through this platform, you may be able to link to other websites.'
        ]
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};