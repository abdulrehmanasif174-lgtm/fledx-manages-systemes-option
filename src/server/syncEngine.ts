import crypto from 'node:crypto';

export type SyncDeletionPolicy =
  | 'PROTECTED_FINANCIAL'
  | 'SOFT_DELETE_BY_DEFAULT'
  | 'ARCHIVABLE'
  | 'APPEND_ONLY';

export interface SyncEntityConfig {
  tableKey: string;
  sheetTab: string;
  idField: string;
  deletionPolicy: SyncDeletionPolicy;
  protectedFields: string[];
  sheetEditableFields: string[];
  labelField?: string;
}

export const SYNC_ENTITY_CONFIG: SyncEntityConfig[] = [
  {
    tableKey: 'Riders',
    sheetTab: 'Riders',
    idField: 'RiderID',
    deletionPolicy: 'SOFT_DELETE_BY_DEFAULT',
    protectedFields: ['PINHash', 'PasswordHash', 'RiderID'],
    sheetEditableFields: ['FullName', 'Mobile', 'Email', 'Project', 'BikeBrand', 'BikeOwner', 'WorkLocation', 'Status', 'RejectionReason', 'ApprovedBy', 'ApprovalDate', 'ProfileLocked', 'Account_Status', 'Is_Deleted'],
    labelField: 'FullName',
  },
  {
    tableKey: 'Bikes',
    sheetTab: 'Bikes',
    idField: 'BikeID',
    deletionPolicy: 'SOFT_DELETE_BY_DEFAULT',
    protectedFields: ['BikeID'],
    sheetEditableFields: ['BikeBrand', 'BikeModel', 'RegistrationNumber', 'ChassisNumber', 'EngineNumber', 'CurrentKM', 'BikeStatus', 'BikeOwner', 'WorkLocation', 'ParkingLocation', 'MulkiyaExpiry', 'Is_Deleted'],
    labelField: 'RegistrationNumber',
  },
  {
    tableKey: 'Handover',
    sheetTab: 'Handover',
    idField: 'HandoverID',
    deletionPolicy: 'ARCHIVABLE',
    protectedFields: ['HandoverID', 'RiderID', 'BikeID'],
    sheetEditableFields: ['HandoverLocation', 'CurrentKM', 'ConditionNotes', 'Is_Deleted'],
  },
  {
    tableKey: 'Receiving',
    sheetTab: 'Receiving',
    idField: 'ReceivingID',
    deletionPolicy: 'ARCHIVABLE',
    protectedFields: ['ReceivingID', 'RiderID', 'BikeID'],
    sheetEditableFields: ['ReturnLocation', 'CurrentKM', 'ConditionNotes', 'BikeNextStatus', 'Is_Deleted'],
  },
  {
    tableKey: 'Live_Assigned_Bikes',
    sheetTab: 'Live_Assigned_Bikes',
    idField: 'AssignmentID',
    deletionPolicy: 'ARCHIVABLE',
    protectedFields: ['AssignmentID', 'RiderID', 'BikeID'],
    sheetEditableFields: ['WorkLocation', 'AssignmentStatus', 'Is_Deleted'],
  },
  {
    tableKey: 'Bike_Inspections',
    sheetTab: 'Bike_Inspections',
    idField: 'InspectionID',
    deletionPolicy: 'ARCHIVABLE',
    protectedFields: ['InspectionID', 'BikeID'],
    sheetEditableFields: ['SummaryStatus', 'FindingsNotes', 'Is_Deleted'],
  },
  {
    tableKey: 'Maintenance_History',
    sheetTab: 'Maintenance_History',
    idField: 'MaintenanceID',
    deletionPolicy: 'ARCHIVABLE',
    protectedFields: ['MaintenanceID', 'BikeID'],
    sheetEditableFields: ['Status', 'ResolutionNotes', 'Is_Deleted'],
  },
  {
    tableKey: 'Penalty_Records',
    sheetTab: 'Penalty_Records',
    idField: 'PenaltyID',
    deletionPolicy: 'PROTECTED_FINANCIAL',
    protectedFields: ['PenaltyID', 'RiderID'],
    sheetEditableFields: ['ApprovalStatus', 'FinalAmount', 'PaidAmount', 'Reason', 'Description', 'RejectionReason', 'AdminRemarks', 'ReviewedBy', 'ReviewedAt', 'Is_Deleted'],
  },
  {
    tableKey: 'Oil_Change',
    sheetTab: 'Oil_Change',
    idField: 'Request_ID',
    deletionPolicy: 'SOFT_DELETE_BY_DEFAULT',
    protectedFields: ['Request_ID', 'Rider_ID', 'Bike_ID'],
    sheetEditableFields: ['Workflow_Status', 'Admin_Status', 'Admin_ID', 'Admin_Approval_Date', 'Rejection_Reason', 'Mechanic_ID', 'Mechanic_Assigned_Date', 'Actual_Service_KM', 'Service_Completion_Date', 'Oil_Type', 'Oil_Quantity', 'Service_Remarks', 'Final_Admin_Status', 'Final_Admin_ID', 'Final_Approval_Date', 'Final_Rejection_Reason', 'Is_Deleted'],
  },
  {
    tableKey: 'Oil_Change_Parts',
    sheetTab: 'Oil_Change_Parts',
    idField: 'Part_ID',
    deletionPolicy: 'SOFT_DELETE_BY_DEFAULT',
    protectedFields: ['Part_ID'],
    sheetEditableFields: ['Part_Name', 'Part_Code', 'Category', 'Bike_Brand', 'Description', 'Unit_Price_AED', 'Active_Status', 'Is_Deleted'],
    labelField: 'Part_Name',
  },
  {
    tableKey: 'Oil_Change_Part_Usage',
    sheetTab: 'Oil_Change_Part_Usage',
    idField: 'Usage_ID',
    deletionPolicy: 'PROTECTED_FINANCIAL',
    protectedFields: ['Usage_ID', 'Request_ID'],
    sheetEditableFields: ['Quantity', 'Unit_Price_AED', 'Line_Total_AED'],
  },
  {
    tableKey: 'Parts_Price_History',
    sheetTab: 'Parts_Price_History',
    idField: 'History_ID',
    deletionPolicy: 'APPEND_ONLY',
    protectedFields: ['History_ID', 'Part_ID'],
    sheetEditableFields: [],
  },
  {
    tableKey: 'Rider_Part_Requests',
    sheetTab: 'Rider_Part_Requests',
    idField: 'Part_Req_ID',
    deletionPolicy: 'SOFT_DELETE_BY_DEFAULT',
    protectedFields: ['Part_Req_ID', 'Rider_ID'],
    sheetEditableFields: ['Workflow_Status', 'Rejection_Reason', 'Admin_ID', 'Is_Deleted'],
  },
  {
    tableKey: 'Repair_Requests',
    sheetTab: 'Repair_Requests',
    idField: 'Repair_Req_ID',
    deletionPolicy: 'SOFT_DELETE_BY_DEFAULT',
    protectedFields: ['Repair_Req_ID', 'Rider_ID'],
    sheetEditableFields: ['Workflow_Status', 'Admin_Notes', 'Assigned_Mechanic_ID', 'Is_Deleted'],
  },
  {
    tableKey: 'Other_Part_Requests',
    sheetTab: 'Other_Part_Requests',
    idField: 'Other_Part_Req_ID',
    deletionPolicy: 'SOFT_DELETE_BY_DEFAULT',
    protectedFields: ['Other_Part_Req_ID', 'Mechanic_ID'],
    sheetEditableFields: ['Workflow_Status', 'Rejection_Reason', 'Approved_Price_AED', 'Is_Deleted'],
  },
  {
    tableKey: 'Oil_Change_Invoices',
    sheetTab: 'Oil_Change_Invoices',
    idField: 'Invoice_ID',
    deletionPolicy: 'PROTECTED_FINANCIAL',
    protectedFields: ['Invoice_ID', 'Request_ID', 'Invoice_Number', 'Grand_Total_AED'],
    sheetEditableFields: ['Remarks'],
  },
  {
    tableKey: 'Oil_Baseline_KM',
    sheetTab: 'Oil_Baseline_KM',
    idField: 'BaselineID',
    deletionPolicy: 'SOFT_DELETE_BY_DEFAULT',
    protectedFields: ['BaselineID', 'BikeID'],
    sheetEditableFields: ['OldKM', 'ServiceDate', 'Notes', 'Is_Deleted'],
  },
  {
    tableKey: 'Documents',
    sheetTab: 'Documents',
    idField: 'DocumentID',
    deletionPolicy: 'SOFT_DELETE_BY_DEFAULT',
    protectedFields: ['DocumentID', 'DriveFileID'],
    sheetEditableFields: ['ReviewStatus', 'AdminRemarks', 'ReviewedBy', 'ReviewedAt', 'ExpiryDate', 'Is_Deleted'],
  },
  {
    tableKey: 'File_Registry',
    sheetTab: 'Drive_Files',
    idField: 'File_ID',
    deletionPolicy: 'ARCHIVABLE',
    protectedFields: ['File_ID'],
    sheetEditableFields: ['DRIVE_FILE_ID', 'Document_Status'],
  },
  {
    tableKey: 'Requests',
    sheetTab: 'Requests',
    idField: 'RequestID',
    deletionPolicy: 'SOFT_DELETE_BY_DEFAULT',
    protectedFields: ['RequestID', 'RiderID'],
    sheetEditableFields: ['Status', 'AdminRemarks', 'Is_Deleted'],
  },
  {
    tableKey: 'Notifications',
    sheetTab: 'Notifications',
    idField: 'NotificationID',
    deletionPolicy: 'ARCHIVABLE',
    protectedFields: ['NotificationID'],
    sheetEditableFields: ['IsRead'],
  },
  {
    tableKey: 'Chat_Messages',
    sheetTab: 'Chat_Messages',
    idField: 'MessageID',
    deletionPolicy: 'APPEND_ONLY',
    protectedFields: ['MessageID', 'RiderID'],
    sheetEditableFields: ['IsRead'],
  },
  {
    tableKey: 'Emergency_Alerts',
    sheetTab: 'Emergency_Alerts',
    idField: 'AlertID',
    deletionPolicy: 'ARCHIVABLE',
    protectedFields: ['AlertID', 'RiderID'],
    sheetEditableFields: ['Status', 'AdminRemarks', 'Is_Deleted'],
  },
  {
    tableKey: 'Team_Contacts',
    sheetTab: 'Team_Contacts',
    idField: 'ContactID',
    deletionPolicy: 'SOFT_DELETE_BY_DEFAULT',
    protectedFields: ['ContactID'],
    sheetEditableFields: ['NameEnglish', 'NameArabic', 'DepartmentEnglish', 'DepartmentArabic', 'WhatsAppNumber', 'PhoneNumber', 'Status', 'DisplayOrder', 'Is_Deleted'],
  },
  {
    tableKey: 'Mechanics',
    sheetTab: 'Mechanics',
    idField: 'MechanicID',
    deletionPolicy: 'SOFT_DELETE_BY_DEFAULT',
    protectedFields: ['MechanicID', 'PIN', 'PasswordHash'],
    sheetEditableFields: ['FullName', 'Mobile', 'Email', 'Workshop', 'Specialization', 'Role', 'Status', 'IsActive', 'Is_Deleted'],
    labelField: 'FullName',
  },
  {
    tableKey: 'Mechanic_Assignments',
    sheetTab: 'Mechanic_Assignments',
    idField: 'Assignment_ID',
    deletionPolicy: 'ARCHIVABLE',
    protectedFields: ['Assignment_ID', 'Request_ID'],
    sheetEditableFields: ['Assignment_Status', 'Notes'],
  },
  {
    tableKey: 'Mechanic_Attendance',
    sheetTab: 'Mechanic_Attendance',
    idField: 'AttendanceID',
    deletionPolicy: 'ARCHIVABLE',
    protectedFields: ['AttendanceID', 'MechanicID'],
    sheetEditableFields: ['Status'],
  },
  {
    tableKey: 'Mechanic_Jobs',
    sheetTab: 'Mechanic_Jobs',
    idField: 'JobID',
    deletionPolicy: 'SOFT_DELETE_BY_DEFAULT',
    protectedFields: ['JobID', 'MechanicID'],
    sheetEditableFields: ['Status', 'RepairNotes', 'LaborCost', 'PartsCost', 'OilCost', 'TotalInvoice', 'InvoiceNotes', 'Is_Deleted'],
  },
  {
    tableKey: 'Mechanic_Overtime',
    sheetTab: 'Mechanic_Overtime',
    idField: 'OvertimeID',
    deletionPolicy: 'SOFT_DELETE_BY_DEFAULT',
    protectedFields: ['OvertimeID', 'MechanicID'],
    sheetEditableFields: ['ApprovalStatus', 'AdminRemarks', 'ApprovedBy', 'ApprovedAt', 'Is_Deleted'],
  },
  {
    tableKey: 'Projects',
    sheetTab: 'Projects',
    idField: 'ProjectID',
    deletionPolicy: 'SOFT_DELETE_BY_DEFAULT',
    protectedFields: ['ProjectID'],
    sheetEditableFields: ['ProjectName', 'IsActive', 'Is_Deleted'],
    labelField: 'ProjectName',
  },
  {
    tableKey: 'Bike_Brands',
    sheetTab: 'Bike_Brands',
    idField: 'BrandID',
    deletionPolicy: 'SOFT_DELETE_BY_DEFAULT',
    protectedFields: ['BrandID'],
    sheetEditableFields: ['BrandName', 'IsActive', 'Is_Deleted'],
    labelField: 'BrandName',
  },
  {
    tableKey: 'Bike_Owners',
    sheetTab: 'Bike_Owners',
    idField: 'OwnerID',
    deletionPolicy: 'SOFT_DELETE_BY_DEFAULT',
    protectedFields: ['OwnerID'],
    sheetEditableFields: ['OwnerName', 'IsActive', 'Is_Deleted'],
    labelField: 'OwnerName',
  },
  {
    tableKey: 'Work_Locations',
    sheetTab: 'Work_Locations',
    idField: 'LocationID',
    deletionPolicy: 'SOFT_DELETE_BY_DEFAULT',
    protectedFields: ['LocationID'],
    sheetEditableFields: ['LocationName', 'IsActive', 'Is_Deleted'],
    labelField: 'LocationName',
  },
  {
    tableKey: 'Settings',
    sheetTab: 'Settings',
    idField: 'SettingKey',
    deletionPolicy: 'APPEND_ONLY',
    protectedFields: ['SettingKey'],
    sheetEditableFields: ['SettingValue', 'Description'],
  },
  {
    tableKey: 'Admin_Users',
    sheetTab: 'Admin_Users',
    idField: 'AdminID',
    deletionPolicy: 'ARCHIVABLE',
    protectedFields: ['AdminID', 'PasswordHash', 'PINHash'],
    sheetEditableFields: ['AdminName', 'Role', 'IsActive'],
    labelField: 'AdminName',
  },
  {
    tableKey: 'Fine_Records',
    sheetTab: 'Fine_Records',
    idField: 'Fine_ID',
    deletionPolicy: 'PROTECTED_FINANCIAL',
    protectedFields: ['Fine_ID', 'Fine_Number', 'Original_Fine_Date', 'Amount', 'Late_Charges', 'Total_Amount', 'Total_Amount_After_Discount', 'Invoice_Number'],
    sheetEditableFields: ['Status', 'Authority_Status', 'Black_Points', 'Black_Points_Expiry_Date', 'Match_Status', 'Bike_ID', 'Rider_ID', 'FLEDX_Payment_Status', 'Payment_Verification_Status', 'Transfer_Eligibility', 'Transfer_Status', 'Dispute_Status', 'Admin_Remarks', 'Is_Deleted'],
    labelField: 'Fine_Number',
  },
  {
    tableKey: 'Fine_Invoices',
    sheetTab: 'Fine_Invoices',
    idField: 'Invoice_ID',
    deletionPolicy: 'PROTECTED_FINANCIAL',
    protectedFields: ['Invoice_ID', 'Invoice_Number', 'Fine_ID', 'Fine_Number', 'Original_Amount_AED', 'Total_Amount_AED', 'Total_After_Discount_AED'],
    sheetEditableFields: ['Authority_Status', 'FLEDX_Payment_Status', 'Transfer_Status'],
  },
  {
    tableKey: 'Fine_Import_History',
    sheetTab: 'Fine_Import_History',
    idField: 'Import_ID',
    deletionPolicy: 'APPEND_ONLY',
    protectedFields: ['Import_ID'],
    sheetEditableFields: [],
  },
  {
    tableKey: 'Fine_Unmatched',
    sheetTab: 'Fine_Unmatched',
    idField: 'Unmatched_ID',
    deletionPolicy: 'ARCHIVABLE',
    protectedFields: ['Unmatched_ID', 'Fine_ID', 'Fine_Number'],
    sheetEditableFields: ['Resolution_Status', 'Resolved_Rider_ID', 'Resolved_Bike_ID'],
  },
  {
    tableKey: 'Fine_Payments',
    sheetTab: 'Fine_Payments',
    idField: 'Payment_ID',
    deletionPolicy: 'PROTECTED_FINANCIAL',
    protectedFields: ['Payment_ID', 'Fine_ID', 'Fine_Number', 'Paid_Amount', 'Rider_ID'],
    sheetEditableFields: ['Verification_Status', 'Rejection_Reason', 'Admin_Remarks', 'Verified_By', 'Verified_At'],
  },
  {
    tableKey: 'Fine_BlackPoints',
    sheetTab: 'Fine_BlackPoints',
    idField: 'BP_ID',
    deletionPolicy: 'PROTECTED_FINANCIAL',
    protectedFields: ['BP_ID', 'Fine_ID', 'Fine_Number'],
    sheetEditableFields: ['Transfer_Eligibility', 'Transfer_Status', 'Transfer_Date', 'Transfer_Reference', 'Transfer_Remarks'],
  },
  {
    tableKey: 'Fine_Transfer_History',
    sheetTab: 'Fine_Transfer_History',
    idField: 'Transfer_ID',
    deletionPolicy: 'APPEND_ONLY',
    protectedFields: ['Transfer_ID', 'Fine_ID'],
    sheetEditableFields: [],
  },
  {
    tableKey: 'Fine_Audit_Log',
    sheetTab: 'Fine_Audit_Log',
    idField: 'Audit_ID',
    deletionPolicy: 'APPEND_ONLY',
    protectedFields: ['Audit_ID'],
    sheetEditableFields: [],
  },
  {
    tableKey: 'Rider_Account_Audit',
    sheetTab: 'Rider_Account_Audit',
    idField: 'Audit_ID',
    deletionPolicy: 'APPEND_ONLY',
    protectedFields: ['Audit_ID'],
    sheetEditableFields: [],
  },
  {
    tableKey: 'Password_Reset_Requests',
    sheetTab: 'Password_Reset_Requests',
    idField: 'Reset_ID',
    deletionPolicy: 'ARCHIVABLE',
    protectedFields: ['Reset_ID', 'Rider_ID', 'Code_Hash'],
    sheetEditableFields: ['Status', 'Remarks'],
  },
  {
    tableKey: 'Bike_History',
    sheetTab: 'Bike_History',
    idField: 'History_ID',
    deletionPolicy: 'APPEND_ONLY',
    protectedFields: ['History_ID', 'BikeID'],
    sheetEditableFields: [],
  },
  {
    tableKey: 'Bike_Damage',
    sheetTab: 'Bike_Damage',
    idField: 'Damage_ID',
    deletionPolicy: 'SOFT_DELETE_BY_DEFAULT',
    protectedFields: ['Damage_ID', 'BikeID'],
    sheetEditableFields: ['Severity', 'Status', 'Action_Required', 'NextBikeStatus', 'Is_Deleted'],
  },
  {
    tableKey: 'Repair_History',
    sheetTab: 'Repair_History',
    idField: 'Repair_History_ID',
    deletionPolicy: 'APPEND_ONLY',
    protectedFields: ['Repair_History_ID', 'BikeID'],
    sheetEditableFields: [],
  },
  {
    tableKey: 'Parking_Transfers',
    sheetTab: 'Parking_Transfers',
    idField: 'Transfer_ID',
    deletionPolicy: 'APPEND_ONLY',
    protectedFields: ['Transfer_ID', 'BikeID'],
    sheetEditableFields: [],
  },
  {
    tableKey: 'Fine_Disputes',
    sheetTab: 'Fine_Disputes',
    idField: 'Dispute_ID',
    deletionPolicy: 'SOFT_DELETE_BY_DEFAULT',
    protectedFields: ['Dispute_ID', 'Fine_ID', 'Rider_ID'],
    sheetEditableFields: ['Status', 'Admin_Reply', 'Internal_Notes', 'Reviewed_By', 'Reviewed_At', 'Is_Deleted'],
  },
  {
    tableKey: 'Device_Tokens',
    sheetTab: 'Device_Tokens',
    idField: 'Token_ID',
    deletionPolicy: 'ARCHIVABLE',
    protectedFields: ['Token_ID', 'User_ID', 'Device_Token'],
    sheetEditableFields: ['Is_Active'],
  },
];

const CONFIG_BY_TABLE = new Map<string, SyncEntityConfig>();
const CONFIG_BY_TAB = new Map<string, SyncEntityConfig>();
for (const cfg of SYNC_ENTITY_CONFIG) {
  CONFIG_BY_TABLE.set(cfg.tableKey, cfg);
  CONFIG_BY_TAB.set(cfg.sheetTab, cfg);
}

export function getSyncEntityConfigByTableOrTab(name: string): SyncEntityConfig | undefined {
  return CONFIG_BY_TABLE.get(name) || CONFIG_BY_TAB.get(name);
}

export interface SyncMutationContext {
  actor: string;
  sourceSystem: string;
  action: string;
}

export function ensureSyncEngineCollections(db: Record<string, any>): boolean {
  let dirty = false;
  if (!Array.isArray(db.Sync_Queue)) {
    db.Sync_Queue = [];
    dirty = true;
  }
  if (!Array.isArray(db.Sync_Audit)) {
    db.Sync_Audit = [];
    dirty = true;
  }
  if (!Array.isArray(db.Sync_Conflicts)) {
    db.Sync_Conflicts = [];
    dirty = true;
  }
  if (!Array.isArray(db.Sync_Deletions)) {
    db.Sync_Deletions = [];
    dirty = true;
  }
  if (!db.Sync_State_Index || typeof db.Sync_State_Index !== 'object' || Array.isArray(db.Sync_State_Index)) {
    db.Sync_State_Index = {};
    dirty = true;
  }
  if (!Array.isArray(db.Processed_Event_Keys)) {
    db.Processed_Event_Keys = [];
    dirty = true;
  }
  return dirty;
}

function stableRowHash(row: Record<string, unknown>, ignoreFields: string[] = []): string {
  const ignore = new Set([
    'Version',
    'Updated_At',
    'UpdatedAt',
    'Updated_By',
    'Sync_Status',
    'Last_Synced_At',
    'Source_System',
    ...ignoreFields,
  ]);
  const keys = Object.keys(row)
    .filter((k) => !ignore.has(k))
    .sort();
  const normalized: Record<string, string> = {};
  for (const k of keys) {
    const val = row[k];
    if (val === undefined || val === null) {
      normalized[k] = '';
    } else if (typeof val === 'boolean') {
      normalized[k] = val ? 'TRUE' : 'FALSE';
    } else if (typeof val === 'object') {
      normalized[k] = JSON.stringify(val);
    } else {
      normalized[k] = String(val).trim();
    }
  }
  return crypto.createHash('sha256').update(JSON.stringify(normalized)).digest('hex').slice(0, 24);
}

function parseTableRowsMap(rows: Array<Record<string, unknown>> | undefined, idField: string): Map<string, Record<string, unknown>> {
  const map = new Map<string, Record<string, unknown>>();
  if (!Array.isArray(rows)) return map;
  for (const r of rows) {
    if (!r || typeof r !== 'object') continue;
    const id = String(r[idField] || '').trim();
    if (!id) continue;
    map.set(id.toUpperCase(), r);
  }
  return map;
}

export function validateDeletionAllowed(
  db: Record<string, any>,
  tableName: string,
  row: Record<string, unknown>
): { allowed: boolean; reason?: string; policy: SyncDeletionPolicy } {
  const cfg = getSyncEntityConfigByTableOrTab(tableName);
  const policy: SyncDeletionPolicy = cfg?.deletionPolicy || 'SOFT_DELETE_BY_DEFAULT';
  const idVal = cfg ? String(row[cfg.idField] || '').trim() : '';

  if (policy === 'APPEND_ONLY') {
    return { allowed: false, policy, reason: `${tableName} is append-only audit/history and cannot be deleted.` };
  }

  if (tableName === 'Riders') {
    const active = (db.Live_Assigned_Bikes || []).some(
      (a: Record<string, unknown>) =>
        String(a.AssignmentStatus || '').toUpperCase() === 'ACTIVE' &&
        String(a.RiderID || '').trim().toUpperCase() === idVal.toUpperCase()
    );
    if (active) {
      return { allowed: false, policy, reason: `Rider ${idVal} has an active bike assignment. Complete Receiving first.` };
    }
  }

  if (tableName === 'Bikes') {
    const active = (db.Live_Assigned_Bikes || []).some(
      (a: Record<string, unknown>) =>
        String(a.AssignmentStatus || '').toUpperCase() === 'ACTIVE' &&
        String(a.BikeID || '').trim().toUpperCase() === idVal.toUpperCase()
    );
    if (active || String(row.BikeStatus || '').toUpperCase() === 'ASSIGNED') {
      return { allowed: false, policy, reason: `Bike ${idVal} is currently assigned to a rider. Complete Receiving first.` };
    }
  }

  if (tableName === 'Fine_Payments') {
    const st = String(row.Verification_Status || '').toUpperCase();
    if (st === 'APPROVED' || st === 'VERIFIED') {
      return { allowed: false, policy, reason: `Financial payment proof ${idVal} is ${st} and protected from deletion.` };
    }
  }

  if (tableName === 'Fine_Invoices') {
    const payStatus = String(row.FLEDX_Payment_Status || '').toUpperCase();
    if (payStatus === 'PAID' || payStatus === 'VERIFIED') {
      return { allowed: false, policy, reason: `Verified fine invoice ${idVal} (${payStatus}) is protected from deletion.` };
    }
  }

  if (tableName === 'Fine_Records') {
    const payStatus = String(row.FLEDX_Payment_Status || '').toUpperCase();
    const verStatus = String(row.Payment_Verification_Status || '').toUpperCase();
    if (payStatus === 'PAID' || verStatus === 'APPROVED') {
      return { allowed: false, policy, reason: `Paid/verified traffic fine ${idVal} is protected from deletion.` };
    }
  }

  if (tableName === 'Oil_Change_Invoices') {
    const invStatus = String(row.Invoice_Status || '').toUpperCase();
    if (invStatus === 'APPROVED' || invStatus === 'VERIFIED') {
      return { allowed: false, policy, reason: `Verified oil change invoice ${idVal} is protected from deletion.` };
    }
  }

  if (tableName === 'Penalty_Records') {
    const payStatus = String(row.PaymentStatus || '').toUpperCase();
    if (payStatus === 'PAID' || payStatus === 'PARTIALLY_PAID') {
      return { allowed: false, policy, reason: `Penalty ${idVal} has recorded payments (${payStatus}) and cannot be deleted.` };
    }
  }

  if (tableName === 'Admin_Users') {
    const role = String(row.Role || '').trim().toUpperCase();
    const targetId = String(row.AdminID || '').trim().toUpperCase();
    if (role === 'SUPER_ADMIN') {
      const remaining = (db.Admin_Users || []).filter(
        (a: Record<string, unknown>) =>
          String(a.Role || '').trim().toUpperCase() === 'SUPER_ADMIN' &&
          String(a.IsActive || 'TRUE').trim().toUpperCase() === 'TRUE' &&
          String(a.Is_Deleted || '').trim().toUpperCase() !== 'TRUE' &&
          String(a.AdminID || '').trim().toUpperCase() !== targetId
      );
      if (remaining.length === 0) {
        return { allowed: false, policy, reason: 'Cannot delete the last active SUPER_ADMIN account.' };
      }
    }
  }

  return { allowed: true, policy };
}

export function appendSyncAudit(
  db: Record<string, any>,
  entry: {
    entityType: string;
    recordId: string;
    action: string;
    sourceSystem: string;
    actor: string;
    details: string;
    status?: string;
    timestamp: string;
    generateIdFn: (prefix: string) => string;
  }
) {
  ensureSyncEngineCollections(db);
  db.Sync_Audit.push({
    Audit_ID: entry.generateIdFn('SAUD'),
    Entity_Type: entry.entityType,
    Record_ID: entry.recordId,
    Action: entry.action,
    Source_System: entry.sourceSystem,
    Actor: entry.actor,
    Status: entry.status || 'OK',
    Details: entry.details,
    Timestamp: entry.timestamp,
  });
  if (db.Sync_Audit.length > 600) {
    db.Sync_Audit = db.Sync_Audit.slice(-600);
  }
}

export function recordSyncDeletion(
  db: Record<string, any>,
  opts: {
    moduleName: string;
    recordId: string;
    deletedBy: string;
    sourceSystem: string;
    deletionMode: 'SOFT_DELETE' | 'HARD_DELETE';
    reason: string;
    snapshotBeforeDelete?: Record<string, unknown>;
    nowTs: string;
    generateIdFn: (prefix: string) => string;
  }
) {
  ensureSyncEngineCollections(db);
  const cfg = getSyncEntityConfigByTableOrTab(opts.moduleName);
  const sheetTab = cfg?.sheetTab || opts.moduleName;
  const upperId = String(opts.recordId || '').trim().toUpperCase();

  // Keep only latest active tombstone per (Sheet_Tab, Record_ID)
  const existing = (db.Sync_Deletions as Array<Record<string, any>>).find(
    (d) =>
      String(d.Sheet_Tab || '') === sheetTab &&
      String(d.Record_ID || '').trim().toUpperCase() === upperId &&
      String(d.Restored_At || '') === ''
  );

  if (existing) {
    const prevMode = String(existing.Deletion_Mode || '').trim().toUpperCase();
    const nextMode = prevMode === 'HARD_DELETE' || opts.deletionMode === 'HARD_DELETE' ? 'HARD_DELETE' : opts.deletionMode;
    existing.Deleted_By = opts.deletedBy;
    existing.Source_System = opts.sourceSystem;
    existing.Deletion_Mode = nextMode;
    existing.Reason = opts.reason;
    existing.Deleted_At = opts.nowTs;
    existing.Propagated_To_Sheets = opts.sourceSystem === 'GOOGLE_SHEET' ? 'TRUE' : 'FALSE';
    if (opts.sourceSystem === 'GOOGLE_SHEET') existing.Propagated_At = opts.nowTs;
  } else {
    db.Sync_Deletions.push({
      Deletion_ID: opts.generateIdFn('SDEL'),
      Module_Name: cfg?.tableKey || opts.moduleName,
      Sheet_Tab: sheetTab,
      Record_ID: String(opts.recordId || '').trim(),
      Deleted_By: opts.deletedBy,
      Source_System: opts.sourceSystem,
      Deletion_Mode: opts.deletionMode,
      Reason: opts.reason,
      Deleted_At: opts.nowTs,
      Restored_At: '',
      Restored_By: '',
      Propagated_To_Sheets: opts.sourceSystem === 'GOOGLE_SHEET' ? 'TRUE' : 'FALSE',
      Propagated_At: opts.sourceSystem === 'GOOGLE_SHEET' ? opts.nowTs : '',
      Snapshot_JSON: opts.snapshotBeforeDelete ? JSON.stringify(opts.snapshotBeforeDelete).slice(0, 1500) : '',
    });
  }

  if (db.Sync_Deletions.length > 500) {
    db.Sync_Deletions = db.Sync_Deletions.slice(-500);
  }
}

export function markTombstoneRestored(
  db: Record<string, any>,
  moduleName: string,
  recordId: string,
  restoredBy: string,
  nowTs: string
) {
  ensureSyncEngineCollections(db);
  const cfg = getSyncEntityConfigByTableOrTab(moduleName);
  const sheetTab = cfg?.sheetTab || moduleName;
  const upperId = String(recordId || '').trim().toUpperCase();
  for (const d of db.Sync_Deletions as Array<Record<string, any>>) {
    if (
      String(d.Sheet_Tab || '') === sheetTab &&
      String(d.Record_ID || '').trim().toUpperCase() === upperId &&
      !d.Restored_At
    ) {
      d.Restored_At = nowTs;
      d.Restored_By = restoredBy;
    }
  }
}

export function isRecordTombstoned(
  db: Record<string, any>,
  moduleOrTab: string,
  recordId: string
): Record<string, any> | undefined {
  ensureSyncEngineCollections(db);
  const cfg = getSyncEntityConfigByTableOrTab(moduleOrTab);
  const sheetTab = cfg?.sheetTab || moduleOrTab;
  const upperId = String(recordId || '').trim().toUpperCase();
  return (db.Sync_Deletions as Array<Record<string, any>>).find(
    (d) =>
      String(d.Sheet_Tab || '') === sheetTab &&
      String(d.Record_ID || '').trim().toUpperCase() === upperId &&
      !String(d.Restored_At || '').trim()
  );
}

export function enqueueSyncEvent(
  db: Record<string, any>,
  event: {
    entityType: string;
    sheetTab: string;
    recordId: string;
    operation: 'CREATE' | 'UPDATE' | 'SOFT_DELETE' | 'RESTORE' | 'HARD_DELETE';
    payload: Record<string, unknown>;
    version: number;
    sourceSystem: string;
    createdBy: string;
    nowTs: string;
    idempotencyKey?: string;
    generateIdFn: (prefix: string) => string;
  }
): { queued: boolean; eventId?: string; deduplicated?: boolean } {
  ensureSyncEngineCollections(db);
  const rowHash = stableRowHash(event.payload || {});
  const idempotencyKey =
    event.idempotencyKey || `${event.sheetTab}:${event.recordId}:${event.operation}:${event.version}:${rowHash}`;

  const processed = new Set<string>(db.Processed_Event_Keys || []);
  if (processed.has(idempotencyKey)) {
    return { queued: false, deduplicated: true };
  }

  // Collapse duplicate active PENDING/FAILED event for the same record in queue to prevent backlog bloat
  const existingPending = (db.Sync_Queue as Array<Record<string, any>>).find(
    (q) =>
      String(q.Sheet_Tab || '') === event.sheetTab &&
      String(q.Record_ID || '').trim().toUpperCase() === String(event.recordId || '').trim().toUpperCase() &&
      (q.Status === 'PENDING' || q.Status === 'FAILED')
  );

  if (existingPending) {
    existingPending.Operation = event.operation;
    existingPending.Payload_JSON = JSON.stringify(event.payload || {});
    existingPending.Version = event.version;
    existingPending.Idempotency_Key = idempotencyKey;
    existingPending.Source_System = event.sourceSystem;
    existingPending.Created_By = event.createdBy;
    existingPending.Updated_At = event.nowTs;
    existingPending.Status = 'PENDING';
    existingPending.Next_Retry_At = '';
    return { queued: true, eventId: String(existingPending.Event_ID || ''), deduplicated: false };
  }

  const eventId = event.generateIdFn('SQ');
  db.Sync_Queue.push({
    Event_ID: eventId,
    Entity_Type: event.entityType,
    Sheet_Tab: event.sheetTab,
    Record_ID: String(event.recordId || '').trim(),
    Operation: event.operation,
    Payload_JSON: JSON.stringify(event.payload || {}),
    Version: event.version,
    Idempotency_Key: idempotencyKey,
    Source_System: event.sourceSystem,
    Created_By: event.createdBy,
    Created_At: event.nowTs,
    Updated_At: event.nowTs,
    Status: 'PENDING',
    Retry_Count: 0,
    Next_Retry_At: '',
    Last_Error: '',
    Synced_At: '',
  });

  if (db.Sync_Queue.length > 800) {
    const active = (db.Sync_Queue as Array<Record<string, any>>).filter(
      (q) => q.Status !== 'SYNCED' && q.Status !== 'ARCHIVED'
    );
    const done = (db.Sync_Queue as Array<Record<string, any>>)
      .filter((q) => q.Status === 'SYNCED' || q.Status === 'ARCHIVED')
      .slice(-250);
    db.Sync_Queue = [...done, ...active];
  }

  return { queued: true, eventId, deduplicated: false };
}

export function buildEntityHashMap(db: Record<string, any>): Map<string, Map<string, { hash: string; row: Record<string, unknown> }>> {
  const out = new Map<string, Map<string, { hash: string; row: Record<string, unknown> }>>();
  for (const cfg of SYNC_ENTITY_CONFIG) {
    const rows = db[cfg.tableKey];
    const map = new Map<string, { hash: string; row: Record<string, unknown> }>();
    if (Array.isArray(rows)) {
      for (const row of rows) {
        if (!row || typeof row !== 'object') continue;
        const id = String(row[cfg.idField] || '').trim().toUpperCase();
        if (!id) continue;
        map.set(id, { hash: stableRowHash(row), row: { ...row } });
      }
    }
    out.set(cfg.tableKey, map);
  }
  return out;
}

export function enqueueSyncMutationsFromDbDiff(
  beforeMap: Map<string, Map<string, { hash: string; row: Record<string, unknown> }>>,
  afterDb: Record<string, any>,
  meta: {
    actor: string;
    sourceSystem: string;
    action: string;
    nowTs: string;
    generateIdFn: (prefix: string) => string;
  }
): { queuedCount: number; eventIds: string[] } {
  ensureSyncEngineCollections(afterDb);
  let queuedCount = 0;
  const eventIds: string[] = [];

  for (const cfg of SYNC_ENTITY_CONFIG) {
    const prevTable = beforeMap.get(cfg.tableKey) || new Map<string, { hash: string; row: Record<string, unknown> }>();
    const afterRows = afterDb[cfg.tableKey];
    if (!Array.isArray(afterRows)) continue;

    const seenAfterIds = new Set<string>();
    for (const row of afterRows as Array<Record<string, any>>) {
      if (!row || typeof row !== 'object') continue;
      const rawId = String(row[cfg.idField] || '').trim();
      if (!rawId) continue;
      const upperId = rawId.toUpperCase();
      seenAfterIds.add(upperId);

      const newHash = stableRowHash(row);
      const prevEntry = prevTable.get(upperId);
      if (!prevEntry) {
        const nextVer = Number(row.Version || 0) || 1;
        row.Version = nextVer;
        if (!row.Updated_At && !row.UpdatedAt) row.Updated_At = meta.nowTs;
        row.Updated_By = row.Updated_By || meta.actor;
        row.Source_System = meta.sourceSystem;
        row.Sync_Status = 'PENDING_SYNC';

        const q = enqueueSyncEvent(afterDb, {
          entityType: cfg.tableKey,
          sheetTab: cfg.sheetTab,
          recordId: rawId,
          operation: 'CREATE',
          payload: row,
          version: nextVer,
          sourceSystem: meta.sourceSystem,
          createdBy: meta.actor,
          nowTs: meta.nowTs,
          generateIdFn: meta.generateIdFn,
        });
        if (q.queued && q.eventId) {
          queuedCount++;
          eventIds.push(q.eventId);
        }
        appendSyncAudit(afterDb, {
          entityType: cfg.tableKey,
          recordId: rawId,
          action: `CREATE (${meta.action})`,
          sourceSystem: meta.sourceSystem,
          actor: meta.actor,
          details: `Queued new ${cfg.sheetTab} record v${nextVer}`,
          timestamp: meta.nowTs,
          generateIdFn: meta.generateIdFn,
        });
      } else if (prevEntry.hash !== newHash) {
        const nextVer = (Number(row.Version || prevEntry.row.Version || 0) || 0) + 1;
        row.Version = nextVer;
        row.Updated_At = meta.nowTs;
        row.Updated_By = meta.actor;
        row.Source_System = meta.sourceSystem;
        row.Sync_Status = 'PENDING_SYNC';

        const wasDeleted = String(prevEntry.row.Is_Deleted || '').toUpperCase() === 'TRUE';
        const isDeletedNow = String(row.Is_Deleted || '').toUpperCase() === 'TRUE';
        const op: 'UPDATE' | 'SOFT_DELETE' | 'RESTORE' =
          !wasDeleted && isDeletedNow ? 'SOFT_DELETE' : wasDeleted && !isDeletedNow ? 'RESTORE' : 'UPDATE';

        if (op === 'SOFT_DELETE') {
          recordSyncDeletion(afterDb, {
            moduleName: cfg.tableKey,
            recordId: rawId,
            deletedBy: meta.actor,
            sourceSystem: meta.sourceSystem,
            deletionMode: 'SOFT_DELETE',
            reason: String(row.Delete_Reason || `Soft deleted via ${meta.action}`),
            snapshotBeforeDelete: prevEntry.row,
            nowTs: meta.nowTs,
            generateIdFn: meta.generateIdFn,
          });
        } else if (op === 'RESTORE') {
          markTombstoneRestored(afterDb, cfg.tableKey, rawId, meta.actor, meta.nowTs);
        }

        const q = enqueueSyncEvent(afterDb, {
          entityType: cfg.tableKey,
          sheetTab: cfg.sheetTab,
          recordId: rawId,
          operation: op,
          payload: row,
          version: nextVer,
          sourceSystem: meta.sourceSystem,
          createdBy: meta.actor,
          nowTs: meta.nowTs,
          generateIdFn: meta.generateIdFn,
        });
        if (q.queued && q.eventId) {
          queuedCount++;
          eventIds.push(q.eventId);
        }
        appendSyncAudit(afterDb, {
          entityType: cfg.tableKey,
          recordId: rawId,
          action: `${op} (${meta.action})`,
          sourceSystem: meta.sourceSystem,
          actor: meta.actor,
          details: `Queued ${op} for ${cfg.sheetTab} record v${nextVer}`,
          timestamp: meta.nowTs,
          generateIdFn: meta.generateIdFn,
        });
      }
    }

    // Detect hard deletions removed from array
    for (const [upperId, prevEntry] of prevTable.entries()) {
      if (!seenAfterIds.has(upperId)) {
        const rawId = String(prevEntry.row[cfg.idField] || upperId);
        const nextVer = (Number(prevEntry.row.Version || 0) || 0) + 1;
        recordSyncDeletion(afterDb, {
          moduleName: cfg.tableKey,
          recordId: rawId,
          deletedBy: meta.actor,
          sourceSystem: meta.sourceSystem,
          deletionMode: 'HARD_DELETE',
          reason: `Hard deleted via ${meta.action}`,
          snapshotBeforeDelete: prevEntry.row,
          nowTs: meta.nowTs,
          generateIdFn: meta.generateIdFn,
        });
        const q = enqueueSyncEvent(afterDb, {
          entityType: cfg.tableKey,
          sheetTab: cfg.sheetTab,
          recordId: rawId,
          operation: 'HARD_DELETE',
          payload: { [cfg.idField]: rawId, Is_Deleted: 'TRUE', Deleted_At: meta.nowTs },
          version: nextVer,
          sourceSystem: meta.sourceSystem,
          createdBy: meta.actor,
          nowTs: meta.nowTs,
          generateIdFn: meta.generateIdFn,
        });
        if (q.queued && q.eventId) {
          queuedCount++;
          eventIds.push(q.eventId);
        }
        appendSyncAudit(afterDb, {
          entityType: cfg.tableKey,
          recordId: rawId,
          action: `HARD_DELETE (${meta.action})`,
          sourceSystem: meta.sourceSystem,
          actor: meta.actor,
          details: `Recorded permanent delete tombstone for ${cfg.sheetTab}:${rawId}`,
          timestamp: meta.nowTs,
          generateIdFn: meta.generateIdFn,
        });
      }
    }
  }

  return { queuedCount, eventIds };
}

export function getSyncBaselineKey(sheetTab: string, recordId: string): string {
  return `${sheetTab}:${String(recordId || '').trim().toUpperCase()}`;
}

export function updateSyncBaselineIndexFromDb(db: Record<string, any>, nowTs: string) {
  ensureSyncEngineCollections(db);
  for (const cfg of SYNC_ENTITY_CONFIG) {
    const rows = db[cfg.tableKey];
    if (!Array.isArray(rows)) continue;
    for (const row of rows as Array<Record<string, any>>) {
      const id = String(row?.[cfg.idField] || '').trim();
      if (!id) continue;
      const key = getSyncBaselineKey(cfg.sheetTab, id);
      db.Sync_State_Index[key] = {
        hash: stableRowHash(row),
        version: Number(row.Version || 1),
        lastSyncedAt: nowTs,
      };
      row.Sync_Status = 'SYNCED';
      row.Last_Synced_At = nowTs;
    }
  }
}

export function markQueueEventsProcessed(
  db: Record<string, any>,
  processedEventIds: string[],
  success: boolean,
  errorMsg: string,
  nowTs: string
) {
  ensureSyncEngineCollections(db);
  const idSet = new Set(processedEventIds);
  const processedKeys = new Set<string>(db.Processed_Event_Keys || []);

  for (const q of db.Sync_Queue as Array<Record<string, any>>) {
    const targetMatch = idSet.size === 0 ? q.Status === 'PENDING' || q.Status === 'FAILED' : idSet.has(String(q.Event_ID || ''));
    if (!targetMatch) continue;
    if (success) {
      q.Status = 'SYNCED';
      q.Synced_At = nowTs;
      q.Last_Error = '';
      q.Next_Retry_At = '';
      if (q.Idempotency_Key) processedKeys.add(String(q.Idempotency_Key));
      if (q.Operation === 'SOFT_DELETE' || q.Operation === 'HARD_DELETE') {
        const delRec = (db.Sync_Deletions as Array<Record<string, any>>).find(
          (d) =>
            String(d.Sheet_Tab || '') === String(q.Sheet_Tab || '') &&
            String(d.Record_ID || '').toUpperCase() === String(q.Record_ID || '').toUpperCase() &&
            !d.Restored_At
        );
        if (delRec) {
          delRec.Propagated_To_Sheets = 'TRUE';
          delRec.Propagated_At = nowTs;
        }
      }
    } else {
      const nextRetryCount = Number(q.Retry_Count || 0) + 1;
      q.Retry_Count = nextRetryCount;
      q.Last_Error = String(errorMsg || 'Sync failed').slice(0, 350);
      if (nextRetryCount >= 5) {
        q.Status = 'DEAD_LETTER';
        q.Next_Retry_At = '';
      } else {
        q.Status = 'FAILED';
        const delayMs = Math.min(300_000, Math.pow(2, nextRetryCount) * 5000);
        q.Next_Retry_At = new Date(Date.now() + delayMs).toISOString();
      }
    }
  }

  db.Processed_Event_Keys = Array.from(processedKeys).slice(-1200);
}

export function retryFailedQueueEvents(
  db: Record<string, any>,
  actor: string,
  nowTs: string,
  generateIdFn: (prefix: string) => string
): number {
  ensureSyncEngineCollections(db);
  let retried = 0;
  for (const q of db.Sync_Queue as Array<Record<string, any>>) {
    if (q.Status === 'FAILED' || q.Status === 'DEAD_LETTER') {
      q.Status = 'PENDING';
      q.Next_Retry_At = '';
      q.Retry_Count = 0;
      q.Updated_At = nowTs;
      retried++;
    }
  }
  if (retried > 0) {
    appendSyncAudit(db, {
      entityType: 'Sync_Queue',
      recordId: 'BATCH',
      action: 'RETRY_FAILED_EVENTS',
      sourceSystem: 'ADMIN_PANEL',
      actor,
      details: `Re-queued ${retried} failed/dead-letter sync event(s).`,
      timestamp: nowTs,
      generateIdFn,
    });
  }
  return retried;
}

function parseSnapshotRows(rows: Array<Array<unknown>> | undefined): Array<Record<string, string>> {
  if (!Array.isArray(rows) || rows.length < 2) return [];
  const headers = rows[0].map((h) => String(h || '').trim());
  const out: Array<Record<string, string>> = [];
  for (let i = 1; i < rows.length; i++) {
    const r = rows[i];
    if (!Array.isArray(r) || r.every((c) => String(c ?? '').trim() === '')) continue;
    const obj: Record<string, string> = {};
    for (let c = 0; c < headers.length; c++) {
      if (headers[c]) {
        obj[headers[c]] = String(r[c] ?? '').trim();
      }
    }
    out.push(obj);
  }
  return out;
}

function hasPendingOutboundForRecord(db: Record<string, any>, sheetTab: string, recordId: string): boolean {
  const upperId = String(recordId || '').trim().toUpperCase();
  return (db.Sync_Queue as Array<Record<string, any>>).some(
    (q) =>
      String(q.Sheet_Tab || '') === sheetTab &&
      String(q.Record_ID || '').trim().toUpperCase() === upperId &&
      (q.Status === 'PENDING' || q.Status === 'PROCESSING' || q.Status === 'FAILED')
  );
}

/**
 * Reconciles Google Sheet additions, editable field updates, conflicts, and deletions into Cloud DB.
 * Must run WITH outbound diff suppressed so Sheet-pulled mutations do not create circular push storms,
 * EXCEPT when blocking an invalid financial deletion or restoring a protected record back to Sheets.
 */
export function reconcileSheetChangesIntoDb(
  db: Record<string, any>,
  snapshot: Record<string, Array<Array<unknown>>>,
  opts: {
    nowTs: string;
    generateIdFn: (prefix: string) => string;
    enableSheetDeletionDetection?: boolean;
  }
): {
  updatedCount: number;
  deletedCount: number;
  conflictCount: number;
  changes: string[];
} {
  ensureSyncEngineCollections(db);
  const changes: string[] = [];
  let deletedCount = 0;
  let conflictCount = 0;

  for (const cfg of SYNC_ENTITY_CONFIG) {
    const rawTabRows = snapshot[cfg.sheetTab];
    if (!Array.isArray(rawTabRows) || rawTabRows.length === 0) continue;

    const sheetRows = parseSnapshotRows(rawTabRows);
    const dbArr = db[cfg.tableKey];
    if (!Array.isArray(dbArr)) continue;

    const sheetMap = new Map<string, Record<string, string>>();
    for (const sr of sheetRows) {
      const sid = String(sr[cfg.idField] || '').trim();
      if (sid) sheetMap.set(sid.toUpperCase(), sr);
    }

    const dbMap = parseTableRowsMap(dbArr, cfg.idField);

    // A) Field-level editable updates & conflict detection for existing records
    for (const [upperId, sr] of sheetMap.entries()) {
      const rawId = String(sr[cfg.idField] || '').trim();
      const target = dbMap.get(upperId);
      const tombstone = isRecordTombstoned(db, cfg.tableKey, rawId);
      const sheetSaysDeleted = String(sr.Is_Deleted || '').toUpperCase() === 'TRUE';

      if (!target) {
        // Respect existing deletion tombstones so deleted rows are NEVER resurrected from stale Sheet snapshots
        if (tombstone && !sheetSaysDeleted) {
          enqueueSyncEvent(db, {
            entityType: cfg.tableKey,
            sheetTab: cfg.sheetTab,
            recordId: rawId,
            operation: tombstone.Deletion_Mode === 'HARD_DELETE' ? 'HARD_DELETE' : 'SOFT_DELETE',
            payload: { [cfg.idField]: rawId, Is_Deleted: 'TRUE', Deleted_At: tombstone.Deleted_At },
            version: 1,
            sourceSystem: 'SYNC_TOMBSTONE_GUARD',
            createdBy: 'SYSTEM',
            nowTs: opts.nowTs,
            generateIdFn: opts.generateIdFn,
          });
        }
        continue;
      }

      // Skip rows handled specially or read-only
      if (cfg.sheetEditableFields.length === 0) continue;

      const baselineKey = getSyncBaselineKey(cfg.sheetTab, rawId);
      const baseline = db.Sync_State_Index[baselineKey];
      const currentCloudHash = stableRowHash(target);
      const pendingOutbound = hasPendingOutboundForRecord(db, cfg.sheetTab, rawId);

      // Compute diff on sheetEditableFields only
      const changedEditableCols: string[] = [];
      for (const col of cfg.sheetEditableFields) {
        if (sr[col] === undefined) continue;
        const sheetVal = String(sr[col] ?? '').trim();
        const cloudVal = String(target[col] ?? '').trim();
        // Do not wipe existing non-empty cloud values with blank cell unless explicit Is_Deleted/RejectionReason/etc.
        if (sheetVal === '' && cloudVal !== '' && col !== 'Is_Deleted' && col !== 'RejectionReason' && col !== 'AdminRemarks' && col !== 'Admin_Remarks') {
          continue;
        }
        if (sheetVal !== cloudVal) {
          // Special numeric normalization for numbers so "1500" == 1500
          const numSheet = Number(sheetVal);
          const numCloud = Number(cloudVal);
          if (sheetVal !== '' && cloudVal !== '' && Number.isFinite(numSheet) && Number.isFinite(numCloud) && numSheet === numCloud) {
            continue;
          }
          changedEditableCols.push(col);
        }
      }

      if (changedEditableCols.length === 0) continue;

      // If Cloud DB has an unsynced pending edit OR modified since baseline, detect conflict vs stale Sheet!
      if (pendingOutbound) {
        // Cloud has newer unsynced local mutation waiting to push -> do NOT overwrite Cloud from stale Sheet
        continue;
      }

      const cloudChangedSinceSync = Boolean(baseline?.hash && baseline.hash !== currentCloudHash);
      if (cloudChangedSinceSync) {
        const existingConflict = (db.Sync_Conflicts as Array<Record<string, any>>).find(
          (c) =>
            String(c.Sheet_Tab || '') === cfg.sheetTab &&
            String(c.Record_ID || '').toUpperCase() === upperId &&
            c.Status === 'PENDING'
        );
        if (!existingConflict) {
          const cloudSnapshot: Record<string, unknown> = {};
          const sheetSnapshot: Record<string, unknown> = {};
          for (const col of changedEditableCols) {
            cloudSnapshot[col] = target[col] ?? '';
            sheetSnapshot[col] = sr[col] ?? '';
          }
          db.Sync_Conflicts.push({
            Conflict_ID: opts.generateIdFn('CONF'),
            Entity_Type: cfg.tableKey,
            Sheet_Tab: cfg.sheetTab,
            Record_ID: rawId,
            Field_Names: changedEditableCols.join(', '),
            Cloud_Value_JSON: JSON.stringify(cloudSnapshot),
            Sheet_Value_JSON: JSON.stringify(sheetSnapshot),
            Cloud_Updated_At: String(target.Updated_At || target.UpdatedAt || ''),
            Sheet_Updated_At: String(sr.Updated_At || sr.UpdatedAt || opts.nowTs),
            Status: 'PENDING',
            Resolution: '',
            Resolved_By: '',
            Resolved_At: '',
            Created_At: opts.nowTs,
          });
          conflictCount++;
          appendSyncAudit(db, {
            entityType: cfg.tableKey,
            recordId: rawId,
            action: 'CONFLICT_DETECTED',
            sourceSystem: 'TWO_WAY_RECONCILE',
            actor: 'SYSTEM',
            status: 'CONFLICT',
            details: `Concurrent changes on ${cfg.sheetTab}:${rawId} fields [${changedEditableCols.join(', ')}]`,
            timestamp: opts.nowTs,
            generateIdFn: opts.generateIdFn,
          });
        }
        continue;
      }

      // Sheet changed cleanly without conflict! Apply editable fields (especially Bikes/Fine_Records/Parts/Dropdowns)
      if (cfg.tableKey === 'Bikes' || cfg.tableKey === 'Fine_Records' || cfg.tableKey === 'Fine_BlackPoints' || cfg.tableKey === 'Oil_Change_Parts' || cfg.tableKey === 'Projects' || cfg.tableKey === 'Bike_Brands' || cfg.tableKey === 'Bike_Owners' || cfg.tableKey === 'Work_Locations' || cfg.tableKey === 'Settings') {
        let appliedHere = false;
        for (const col of changedEditableCols) {
          if (col === 'Is_Deleted' && String(sr[col]).toUpperCase() === 'TRUE') {
            const guard = validateDeletionAllowed(db, cfg.tableKey, target);
            if (!guard.allowed) {
              appendSyncAudit(db, {
                entityType: cfg.tableKey,
                recordId: rawId,
                action: 'BLOCKED_SHEET_DELETE',
                sourceSystem: 'GOOGLE_SHEET',
                actor: 'Google Sheet',
                status: 'BLOCKED',
                details: guard.reason || 'Protected record cannot be deleted from Sheet.',
                timestamp: opts.nowTs,
                generateIdFn: opts.generateIdFn,
              });
              continue;
            }
            target.Is_Deleted = 'TRUE';
            target.Deleted_At = opts.nowTs;
            target.Deleted_By = 'Google Sheet';
            target.Delete_Reason = 'Marked deleted in Google Sheets';
            recordSyncDeletion(db, {
              moduleName: cfg.tableKey,
              recordId: rawId,
              deletedBy: 'Google Sheet',
              sourceSystem: 'GOOGLE_SHEET',
              deletionMode: 'SOFT_DELETE',
              reason: 'Marked deleted in Google Sheets',
              snapshotBeforeDelete: target,
              nowTs: opts.nowTs,
              generateIdFn: opts.generateIdFn,
            });
            deletedCount++;
            appliedHere = true;
            continue;
          }
          if (['CurrentKM', 'Unit_Price_AED', 'Black_Points'].includes(col)) {
            const num = Number(sr[col]);
            if (Number.isFinite(num)) {
              target[col] = num;
              appliedHere = true;
            }
          } else {
            target[col] = sr[col];
            appliedHere = true;
          }
        }
        if (appliedHere) {
          target.Updated_At = opts.nowTs;
          target.UpdatedAt = opts.nowTs;
          target.Updated_By = 'Google Sheet';
          target.Source_System = 'GOOGLE_SHEET';
          target.Version = (Number(target.Version || 0) || 0) + 1;
          changes.push(`${cfg.sheetTab} ${rawId} updated from Google Sheet (${changedEditableCols.join(', ')})`);
        }
      }
    }

    // B) Two-way Deletion Detection (Sheet row removed physically for previously synced records)
    if (opts.enableSheetDeletionDetection !== false && cfg.deletionPolicy !== 'APPEND_ONLY') {
      for (const [upperId, row] of dbMap.entries()) {
        if (String(row.Is_Deleted || '').toUpperCase() === 'TRUE') continue;
        if (sheetMap.has(upperId)) continue;
        const rawId = String(row[cfg.idField] || upperId).trim();
        const baselineKey = getSyncBaselineKey(cfg.sheetTab, rawId);
        // Only treat missing Sheet row as a Sheet deletion if it WAS previously synced to Sheets and has no pending CREATE queued
        const wasSyncedBefore = Boolean(db.Sync_State_Index[baselineKey]);
        if (!wasSyncedBefore || hasPendingOutboundForRecord(db, cfg.sheetTab, rawId)) continue;

        const guard = validateDeletionAllowed(db, cfg.tableKey, row);
        if (!guard.allowed) {
          // Restore protected record back into Sheets on next push!
          enqueueSyncEvent(db, {
            entityType: cfg.tableKey,
            sheetTab: cfg.sheetTab,
            recordId: rawId,
            operation: 'UPDATE',
            payload: row,
            version: (Number(row.Version || 0) || 0) + 1,
            sourceSystem: 'CLOUD_PROTECTION_GUARD',
            createdBy: 'SYSTEM',
            nowTs: opts.nowTs,
            generateIdFn: opts.generateIdFn,
          });
          appendSyncAudit(db, {
            entityType: cfg.tableKey,
            recordId: rawId,
            action: 'BLOCKED_SHEET_ROW_REMOVAL',
            sourceSystem: 'GOOGLE_SHEET',
            actor: 'Google Sheet',
            status: 'BLOCKED',
            details: `${guard.reason} Re-queued row restoration to Sheets.`,
            timestamp: opts.nowTs,
            generateIdFn: opts.generateIdFn,
          });
          continue;
        }

        // Apply soft-delete propagation into Cloud DB (and disable Rider/Mechanic login if Rider/Mechanic)
        row.Is_Deleted = 'TRUE';
        row.Deleted_At = opts.nowTs;
        row.Deleted_By = 'Google Sheet';
        row.Delete_Reason = 'Row deleted in Google Sheets';
        row.Updated_At = opts.nowTs;
        row.UpdatedAt = opts.nowTs;
        row.Source_System = 'GOOGLE_SHEET';
        row.Version = (Number(row.Version || 0) || 0) + 1;
        if (cfg.tableKey === 'Riders') {
          row.Account_Status = 'DEACTIVATED';
        }
        if (cfg.tableKey === 'Mechanics') {
          row.IsActive = 'FALSE';
        }

        recordSyncDeletion(db, {
          moduleName: cfg.tableKey,
          recordId: rawId,
          deletedBy: 'Google Sheet',
          sourceSystem: 'GOOGLE_SHEET',
          deletionMode: 'SOFT_DELETE',
          reason: 'Row deleted in Google Sheets',
          snapshotBeforeDelete: row,
          nowTs: opts.nowTs,
          generateIdFn: opts.generateIdFn,
        });
        appendSyncAudit(db, {
          entityType: cfg.tableKey,
          recordId: rawId,
          action: 'SHEET_DELETION_SYNCED',
          sourceSystem: 'GOOGLE_SHEET',
          actor: 'Google Sheet',
          details: `Soft-deleted ${cfg.tableKey}:${rawId} after row removal in Google Sheets.`,
          timestamp: opts.nowTs,
          generateIdFn: opts.generateIdFn,
        });
        deletedCount++;
        changes.push(`${cfg.sheetTab} ${rawId} soft-deleted (removed in Google Sheet)`);
      }
    }
  }

  return {
    updatedCount: changes.length,
    deletedCount,
    conflictCount,
    changes,
  };
}

export function resolveSyncConflictRecord(
  db: Record<string, any>,
  conflictId: string,
  resolution: 'KEEP_CLOUD' | 'ACCEPT_SHEET',
  adminEmail: string,
  nowTs: string,
  generateIdFn: (prefix: string) => string
): { ok: boolean; message: string; conflict?: Record<string, any> } {
  ensureSyncEngineCollections(db);
  const conflict = (db.Sync_Conflicts as Array<Record<string, any>>).find(
    (c) => String(c.Conflict_ID || '') === String(conflictId || '').trim()
  );
  if (!conflict) {
    return { ok: false, message: 'Sync conflict record not found.' };
  }
  if (conflict.Status !== 'PENDING') {
    return { ok: false, message: `Conflict ${conflictId} is already ${conflict.Status}.` };
  }

  const cfg = getSyncEntityConfigByTableOrTab(String(conflict.Entity_Type || conflict.Sheet_Tab || ''));
  if (!cfg) {
    return { ok: false, message: `Unsupported entity type: ${conflict.Entity_Type}` };
  }

  const table = db[cfg.tableKey];
  const recordId = String(conflict.Record_ID || '').trim();
  const row = Array.isArray(table)
    ? table.find((r: Record<string, any>) => String(r[cfg.idField] || '').trim().toUpperCase() === recordId.toUpperCase())
    : undefined;

  if (!row) {
    return { ok: false, message: `Target record ${cfg.tableKey}:${recordId} not found in Cloud DB.` };
  }

  if (resolution === 'ACCEPT_SHEET') {
    let sheetVals: Record<string, unknown> = {};
    try {
      sheetVals = JSON.parse(String(conflict.Sheet_Value_JSON || '{}'));
    } catch {
      sheetVals = {};
    }
    for (const [k, v] of Object.entries(sheetVals)) {
      if (cfg.protectedFields.includes(k)) continue;
      row[k] = v;
    }
    row.Updated_At = nowTs;
    row.UpdatedAt = nowTs;
    row.Updated_By = adminEmail;
    row.Source_System = 'CONFLICT_ACCEPT_SHEET';
    row.Version = (Number(row.Version || 0) || 0) + 1;
    db.Sync_State_Index[getSyncBaselineKey(cfg.sheetTab, recordId)] = {
      hash: stableRowHash(row),
      version: Number(row.Version),
      lastSyncedAt: nowTs,
    };
  } else {
    // KEEP_CLOUD: bump version & queue push back to Sheet
    row.Updated_At = nowTs;
    row.UpdatedAt = nowTs;
    row.Updated_By = adminEmail;
    row.Source_System = 'CONFLICT_KEEP_CLOUD';
    row.Version = (Number(row.Version || 0) || 0) + 1;
    enqueueSyncEvent(db, {
      entityType: cfg.tableKey,
      sheetTab: cfg.sheetTab,
      recordId,
      operation: 'UPDATE',
      payload: row,
      version: Number(row.Version),
      sourceSystem: 'ADMIN_CONFLICT_RESOLUTION',
      createdBy: adminEmail,
      nowTs,
      generateIdFn,
    });
  }

  conflict.Status = 'RESOLVED';
  conflict.Resolution = resolution;
  conflict.Resolved_By = adminEmail;
  conflict.Resolved_At = nowTs;

  appendSyncAudit(db, {
    entityType: cfg.tableKey,
    recordId,
    action: `CONFLICT_RESOLVED_${resolution}`,
    sourceSystem: 'ADMIN_PANEL',
    actor: adminEmail,
    details: `Resolved conflict ${conflictId} using ${resolution}.`,
    timestamp: nowTs,
    generateIdFn,
  });

  return { ok: true, message: `Conflict ${conflictId} resolved (${resolution}).`, conflict };
}

export function runDataReconciliationAudit(
  db: Record<string, any>,
  snapshot: Record<string, Array<Array<unknown>>> | null,
  nowTs: string,
  generateIdFn: (prefix: string) => string,
  actor = 'SYSTEM'
) {
  ensureSyncEngineCollections(db);
  const tableSummaries: Array<{
    table: string;
    sheetTab: string;
    cloudActiveCount: number;
    cloudDeletedCount: number;
    sheetCount: number;
    missingInSheet: number;
    missingInCloud: number;
  }> = [];

  let totalCloudRows = 0;
  let totalSheetRows = 0;

  for (const cfg of SYNC_ENTITY_CONFIG) {
    const cloudRows = Array.isArray(db[cfg.tableKey]) ? (db[cfg.tableKey] as Array<Record<string, any>>) : [];
    const cloudActive = cloudRows.filter((r) => String(r.Is_Deleted || '').toUpperCase() !== 'TRUE');
    const cloudDeleted = cloudRows.length - cloudActive.length;
    const cloudIds = new Set(cloudRows.map((r) => String(r[cfg.idField] || '').trim().toUpperCase()).filter(Boolean));

    const sheetParsed = snapshot && snapshot[cfg.sheetTab] ? parseSnapshotRows(snapshot[cfg.sheetTab]) : [];
    const sheetIds = new Set(sheetParsed.map((r) => String(r[cfg.idField] || '').trim().toUpperCase()).filter(Boolean));

    let missingInSheet = 0;
    let missingInCloud = 0;
    if (snapshot && snapshot[cfg.sheetTab]) {
      for (const cid of cloudIds) {
        if (!sheetIds.has(cid)) missingInSheet++;
      }
      for (const sid of sheetIds) {
        if (!cloudIds.has(sid)) missingInCloud++;
      }
    }

    totalCloudRows += cloudRows.length;
    totalSheetRows += sheetParsed.length;

    tableSummaries.push({
      table: cfg.tableKey,
      sheetTab: cfg.sheetTab,
      cloudActiveCount: cloudActive.length,
      cloudDeletedCount: cloudDeleted,
      sheetCount: sheetParsed.length,
      missingInSheet,
      missingInCloud,
    });
  }

  const pendingQueueCount = (db.Sync_Queue as Array<Record<string, any>>).filter(
    (q) => q.Status === 'PENDING' || q.Status === 'FAILED'
  ).length;
  const conflictsPending = (db.Sync_Conflicts as Array<Record<string, any>>).filter((c) => c.Status === 'PENDING').length;
  const activeTombstones = (db.Sync_Deletions as Array<Record<string, any>>).filter((d) => !d.Restored_At).length;

  const summary = {
    checkedAt: nowTs,
    sheetSnapshotAvailable: Boolean(snapshot),
    totalTables: SYNC_ENTITY_CONFIG.length,
    totalCloudRows,
    totalSheetRows,
    pendingQueueCount,
    conflictsPending,
    activeTombstones,
    tables: tableSummaries,
  };

  appendSyncAudit(db, {
    entityType: 'RECONCILIATION',
    recordId: 'FULL',
    action: 'DATA_RECONCILIATION',
    sourceSystem: 'SYNC_CONTROL_PANEL',
    actor,
    details: `Checked ${SYNC_ENTITY_CONFIG.length} tables (Cloud: ${totalCloudRows} rows, Sheet: ${totalSheetRows} rows, Pending Queue: ${pendingQueueCount}, Conflicts: ${conflictsPending}).`,
    timestamp: nowTs,
    generateIdFn,
  });

  return summary;
}

export function getSyncControlOverview(
  db: Record<string, any>,
  runtime: Record<string, any> | null,
  cfg: Record<string, any> | null
) {
  ensureSyncEngineCollections(db);
  const queue = db.Sync_Queue as Array<Record<string, any>>;
  const conflicts = db.Sync_Conflicts as Array<Record<string, any>>;
  const deletions = db.Sync_Deletions as Array<Record<string, any>>;
  const audit = db.Sync_Audit as Array<Record<string, any>>;

  const pendingCount = queue.filter((q) => q.Status === 'PENDING').length;
  const failedCount = queue.filter((q) => q.Status === 'FAILED').length;
  const deadLetterCount = queue.filter((q) => q.Status === 'DEAD_LETTER').length;
  const syncedCount = queue.filter((q) => q.Status === 'SYNCED').length;
  const pendingConflicts = conflicts.filter((c) => c.Status === 'PENDING');
  const activeDeletions = deletions.filter((d) => !d.Restored_At);

  let overallHealth = String(runtime?.syncState || 'CONNECTED');
  if (pendingConflicts.length > 0 && overallHealth === 'CONNECTED') {
    overallHealth = 'CONFLICT';
  } else if ((failedCount > 0 || deadLetterCount > 0) && overallHealth === 'CONNECTED') {
    overallHealth = 'DEGRADED';
  }

  return {
    overallHealth,
    lastSyncedAt: cfg?.lastSyncedAt || '',
    lastSyncError: cfg?.lastSyncError || '',
    counts: {
      pending: pendingCount,
      failed: failedCount,
      deadLetter: deadLetterCount,
      synced: syncedCount,
      pendingConflicts: pendingConflicts.length,
      totalConflicts: conflicts.length,
      activeDeletions: activeDeletions.length,
      totalAuditEntries: audit.length,
      baselineIndexedRecords: Object.keys(db.Sync_State_Index || {}).length,
    },
    queue: [...queue].reverse().slice(0, 120),
    conflicts: [...conflicts].reverse().slice(0, 80),
    deletions: [...deletions].reverse().slice(0, 100),
    audit: [...audit].reverse().slice(0, 120),
  };
}
