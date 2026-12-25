/**
 * FLEDX DELIVERY SERVICE — Authentication Actions (Rider & Admin)
 */

function handleRegisterRider_(payload) {
  var fullName = String(payload.FullName || '').trim();
  var riderId = String(payload.RiderID || '').replace(/\s+/g, '').toUpperCase();
  var mobile = String(payload.Mobile || '').trim();
  var email = String(payload.Email || '').trim();
  var project = String(payload.Project || '').trim();
  var bikeBrand = String(payload.BikeBrand || '').trim();
  var bikeOwner = String(payload.BikeOwner || '').trim();
  var workLocation = String(payload.WorkLocation || '').trim();
  var pin = String(payload.PIN || '').trim();
  var confirmPin = String(payload.ConfirmPIN || '').trim();

  if (!fullName || !riderId || !mobile || !pin) {
    return jsonErr_('Full Name, Rider ID, Mobile Number, and PIN are required.');
  }
  if (pin.length < 4 || !/^\d+$/.test(pin)) {
    return jsonErr_('PIN must be at least 4 numeric digits.');
  }
  if (pin !== confirmPin) {
    return jsonErr_('PIN and Confirm PIN do not match.');
  }

  return withLock_(function () {
    var existing = findRowObj_(FLEDX_SHEETS.RIDERS, 'RiderID', riderId);
    if (existing) {
      return jsonErr_('Rider ID "' + riderId + '" is already registered.');
    }

    var profilePhotoFileId = '';
    if (payload.PhotoBase64 && payload.PhotoMimeType) {
      var mime = String(payload.PhotoMimeType);
      if (mime.indexOf('image/') !== 0) {
        return jsonErr_('Profile photo must be an image file.');
      }
      var cleanB64 = String(payload.PhotoBase64);
      if (cleanB64.indexOf(',') !== -1) cleanB64 = cleanB64.split(',')[1];
      var folderKey = getProp_(PROP_KEYS.RIDER_PROFILE_FOLDER_ID) ? PROP_KEYS.RIDER_PROFILE_FOLDER_ID : PROP_KEYS.DOCS_FOLDER_ID;
      try {
        profilePhotoFileId = savePrivateDriveFile_(
          folderKey,
          riderId,
          riderId + '_PROFILE_' + (payload.PhotoFileName || 'photo.jpg'),
          mime,
          cleanB64
        );
      } catch (photoErr) {
        Logger.log('Optional profile photo upload skipped during registration for ' + riderId + ': ' + photoErr);
      }
    }

    var now = nowDubai_();
    appendRowObj_(FLEDX_SHEETS.RIDERS, {
      RiderID: riderId,
      FullName: fullName,
      Mobile: mobile,
      Email: email,
      Project: project,
      BikeBrand: bikeBrand,
      BikeOwner: bikeOwner,
      WorkLocation: workLocation,
      ProfilePhotoFileID: profilePhotoFileId,
      PINHash: hashSecret_(pin),
      Status: 'PENDING',
      RegistrationDate: now,
      ApprovedBy: '',
      ApprovalDate: '',
      RejectionReason: '',
      LastLogin: '',
      CreatedAt: now,
      UpdatedAt: now,
      ProfileLocked: 'FALSE',
      ProfileUpdatedOnceAt: ''
    });
    logActivity_('RIDER', riderId, 'REGISTER', 'New rider registered (pending Admin approval).');
    return jsonOk_('Registration submitted! Please wait for Admin approval before logging in.', {
      RiderID: riderId,
      Status: 'PENDING',
      ProfilePhotoFileID: profilePhotoFileId
    });
  });
}

function handleLoginRider_(payload) {
  var riderId = String(payload.RiderID || '').replace(/\s+/g, '').toUpperCase();
  var pin = String(payload.PIN || '').trim();
  if (!riderId || !pin) {
    return jsonErr_('Rider ID and PIN are required.');
  }
  var rider = findRowObj_(FLEDX_SHEETS.RIDERS, 'RiderID', riderId);
  if (!rider) {
    return jsonErr_('Invalid Rider ID or PIN.');
  }
  if (!verifySecret_(pin, rider.PINHash)) {
    return jsonErr_('Invalid Rider ID or PIN.');
  }
  var riderStatus = String(rider.Status || '').trim().toUpperCase();
  if (riderStatus === 'PENDING') {
    return jsonErr_('Your registration is awaiting Admin approval.', { status: 'PENDING' });
  }
  if (riderStatus === 'REJECTED') {
    return jsonErr_(
      'Registration rejected' + (rider.RejectionReason ? ': ' + rider.RejectionReason : '.'),
      { status: 'REJECTED' }
    );
  }
  if (riderStatus === 'SUSPENDED') {
    return jsonErr_('Your account has been suspended. Please contact FLEDX Admin.', { status: 'SUSPENDED' });
  }
  if (riderStatus !== 'APPROVED') {
    return jsonErr_('Account status does not permit login.');
  }

  var session = createSession_('RIDER', rider.RiderID, { fullName: rider.FullName });
  var now = nowDubai_();
  updateRowObj_(FLEDX_SHEETS.RIDERS, rider._rowIndex, { LastLogin: now, UpdatedAt: now });
  logActivity_('RIDER', rider.RiderID, 'LOGIN', 'Rider logged in successfully.');

  return jsonOk_('Login successful.', {
    token: session.token,
    expiresAt: session.expiresAt,
    rider: sanitizeRider_(rider)
  });
}

function handleValidateSession_(payload) {
  var ctx = requireRiderSession_(payload);
  return jsonOk_('Session valid.', { rider: sanitizeRider_(ctx.rider) });
}

function handleLogoutRider_(payload) {
  if (payload && payload.token) {
    revokeSession_(payload.token);
  }
  return jsonOk_('Logged out successfully.', null);
}

function handleAdminLogin_(payload) {
  var identifier = String(payload.AdminIdentifier || payload.AdminName || payload.AdminEmail || '').trim();
  var pin = String(payload.PIN || '').trim();
  var password = String(payload.Password || '').trim();
  var authMode = String(payload.AuthMode || (pin && !password ? 'PIN' : 'PASSWORD')).trim().toUpperCase();
  var deviceInfo = String(payload.DeviceInfo || 'Admin Web').trim();

  if (!identifier) {
    return jsonErr_('Admin Name, ID, or Email is required.');
  }
  if (authMode === 'PIN') {
    if (!/^\d{4}$/.test(pin)) {
      return jsonErr_('A valid 4-digit numeric PIN is required.');
    }
  } else if (!password && !pin) {
    return jsonErr_('Password or 4-digit PIN is required.');
  }

  var admin = findAdminAccountByIdentifier_(identifier);
  if (!admin || String(admin.IsActive).toUpperCase() !== 'TRUE') {
    recordAdminLoginHistory_(
      admin || { AdminID: '', AdminName: identifier, AdminEmail: identifier },
      'LOGIN_FAILED',
      authMode,
      deviceInfo,
      admin ? 'Admin account inactive' : 'Unknown admin identifier'
    );
    return jsonErr_('Invalid admin credentials or inactive account.');
  }

  var verified = false;
  if (authMode === 'PIN' || (pin && !password)) {
    verified = Boolean(admin.PINHash && verifySecret_(pin, admin.PINHash));
  } else {
    verified = Boolean(admin.PasswordHash && verifySecret_(password, admin.PasswordHash));
  }

  if (!verified) {
    recordAdminLoginHistory_(admin, 'LOGIN_FAILED', authMode, deviceInfo, 'Invalid ' + (authMode === 'PIN' ? 'PIN' : 'password'));
    return jsonErr_(authMode === 'PIN' ? 'Invalid Admin Name or 4-digit PIN.' : 'Invalid admin email or password.');
  }

  var session = createSession_('ADMIN', admin.AdminID, {
    role: admin.Role,
    email: admin.AdminEmail,
    adminName: admin.AdminName,
    deviceInfo: deviceInfo
  });
  recordAdminLoginHistory_(admin, 'LOGIN_SUCCESS', authMode, deviceInfo, 'Session ' + session.sessionId + ' created');
  logActivity_('ADMIN', admin.AdminID, 'ADMIN_LOGIN', 'Admin ' + admin.AdminEmail + ' logged in (' + authMode + ').');
  return jsonOk_('Admin login successful.', {
    token: session.token,
    expiresAt: session.expiresAt,
    sessionId: session.sessionId,
    admin: {
      AdminID: admin.AdminID,
      AdminName: admin.AdminName,
      AdminEmail: admin.AdminEmail,
      Role: admin.Role
    }
  });
}

function handleValidateAdminSession_(payload) {
  var ctx = requireAdminSession_(payload);
  return jsonOk_('Admin session valid.', {
    sessionId: ctx.session.sessionId || '',
    expiresAt: ctx.session.expiresAt,
    admin: {
      AdminID: ctx.admin.AdminID,
      AdminName: ctx.admin.AdminName,
      AdminEmail: ctx.admin.AdminEmail,
      Role: ctx.admin.Role
    }
  });
}

function handleRefreshAdminSession_(payload) {
  var ctx = requireAdminSession_(payload);
  var refreshed = refreshAdminSession_(payload && payload.token, payload && payload.DeviceInfo);
  if (!refreshed) {
    return jsonErr_('UNAUTHORIZED: Invalid or expired admin session.');
  }
  return jsonOk_('Admin session refreshed.', {
    token: refreshed.token,
    expiresAt: refreshed.expiresAt,
    sessionId: refreshed.sessionId,
    admin: {
      AdminID: ctx.admin.AdminID,
      AdminName: ctx.admin.AdminName,
      AdminEmail: ctx.admin.AdminEmail,
      Role: ctx.admin.Role
    }
  });
}

function handleAdminLogout_(payload) {
  var token = payload && payload.token ? String(payload.token).trim() : '';
  var sess = getSession_(token);
  if (token) {
    revokeSession_(token, sess && sess.extra ? sess.extra.email : 'ADMIN', 'Admin signed out');
  }
  if (sess && sess.type === 'ADMIN') {
    recordAdminLoginHistory_(
      { AdminID: sess.subjectId, AdminName: sess.extra && sess.extra.adminName, AdminEmail: sess.extra && sess.extra.email },
      'LOGOUT',
      'SESSION',
      (payload && payload.DeviceInfo) || 'Admin Web',
      'Signed out session ' + (sess.sessionId || '')
    );
  }
  return jsonOk_('Admin signed out successfully.', null);
}

function handleAdminLogoutAllDevices_(payload) {
  var ctx = requireAdminSession_(payload);
  var targetId = String((payload && payload.TargetAdminID) || ctx.admin.AdminID).trim();
  if (targetId.toUpperCase() !== String(ctx.admin.AdminID || '').toUpperCase() && String(ctx.admin.Role || '').toUpperCase() !== 'SUPER_ADMIN') {
    return jsonErr_('FORBIDDEN: Only Super Admin can revoke other admins sessions.');
  }
  var revokedCount = purgeSubjectSessions_(targetId, ctx.admin.AdminEmail, 'Logout all devices requested');
  recordAdminLoginHistory_(
    ctx.admin,
    'LOGOUT_ALL_DEVICES',
    'SESSION',
    (payload && payload.DeviceInfo) || 'Admin Web',
    'Revoked ' + revokedCount + ' session(s) for ' + targetId
  );
  logActivity_('ADMIN', ctx.admin.AdminID, 'LOGOUT_ALL_DEVICES', 'Revoked ' + revokedCount + ' session(s) for ' + targetId);
  return jsonOk_('Revoked ' + revokedCount + ' active admin session(s).', { revokedCount: revokedCount });
}

function handleAdminGetSessionAudit_(payload) {
  requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN', 'VIEWER']);
  ensureSheetWithHeaders_(FLEDX_SHEETS.ADMIN_SESSIONS);
  ensureSheetWithHeaders_(FLEDX_SHEETS.ADMIN_LOGIN_HISTORY);
  var sessions = getAllRows_(FLEDX_SHEETS.ADMIN_SESSIONS).map(function (s) {
    var copy = {};
    var keys = Object.keys(s);
    for (var i = 0; i < keys.length; i++) {
      if (keys[i] !== 'Token_Hash' && keys[i] !== '_rowIndex') copy[keys[i]] = s[keys[i]];
    }
    return copy;
  }).reverse();
  var history = getAllRows_(FLEDX_SHEETS.ADMIN_LOGIN_HISTORY).slice(-200).reverse();
  return jsonOk_('Admin session & login audit loaded.', {
    sessions: sessions,
    loginHistory: history
  });
}
