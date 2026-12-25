/**
 * FLEDX DELIVERY SERVICE — Master Apps Script Backend
 */


/****************************************
 * MODULE: Config.gs
 ****************************************/

/**
 * FLEDX DELIVERY SERVICE — Google Apps Script Configuration & Schema Constants
 * Consistent column headers across all 29 Google Sheets tabs.
 */

var FLEDX_SHEETS = {
  DASHBOARD: 'Dashboard',
  RIDERS: 'Riders',
  BIKES: 'Bikes',
  HANDOVER: 'Handover',
  RECEIVING: 'Receiving',
  LIVE_ASSIGNED_BIKES: 'Live_Assigned_Bikes',
  BIKE_INSPECTIONS: 'Bike_Inspections',
  MAINTENANCE_HISTORY: 'Maintenance_History',
  PENALTY_RECORDS: 'Penalty_Records',
  DOCUMENTS: 'Documents',
  DRIVE_FILES: 'Drive_Files',
  OIL_CHANGE: 'Oil_Change',
  OIL_CHANGE_PARTS: 'Oil_Change_Parts',
  OIL_CHANGE_PART_USAGE: 'Oil_Change_Part_Usage',
  PARTS_PRICE_HISTORY: 'Parts_Price_History',
  RIDER_PART_REQUESTS: 'Rider_Part_Requests',
  REPAIR_REQUESTS: 'Repair_Requests',
  OTHER_PART_REQUESTS: 'Other_Part_Requests',
  OIL_CHANGE_INVOICES: 'Oil_Change_Invoices',
  OIL_BASELINE_KM: 'Oil_Baseline_KM',
  REQUESTS: 'Requests',
  NOTIFICATIONS: 'Notifications',
  CHAT_MESSAGES: 'Chat_Messages',
  EMERGENCY_ALERTS: 'Emergency_Alerts',
  TEAM_CONTACTS: 'Team_Contacts',
  MECHANICS: 'Mechanics',
  MECHANIC_ASSIGNMENTS: 'Mechanic_Assignments',
  MECHANIC_ATTENDANCE: 'Mechanic_Attendance',
  MECHANIC_JOBS: 'Mechanic_Jobs',
  MECHANIC_OVERTIME: 'Mechanic_Overtime',
  PROJECTS: 'Projects',
  BIKE_BRANDS: 'Bike_Brands',
  BIKE_OWNERS: 'Bike_Owners',
  WORK_LOCATIONS: 'Work_Locations',
  SETTINGS: 'Settings',
  ADMIN_USERS: 'Admin_Users',
  ADMIN_SESSIONS: 'Admin_Sessions',
  ADMIN_LOGIN_HISTORY: 'Admin_Login_History',
  SYNC_QUEUE: 'Sync_Queue',
  SYNC_AUDIT: 'Sync_Audit',
  SYNC_CONFLICTS: 'Sync_Conflicts',
  SYNC_DELETIONS: 'Sync_Deletions',
  ACTIVITY_LOGS: 'Activity_Logs',
  BULK_IMPORT_HISTORY: 'Bulk_Import_History',
  BULK_EXPORT_HISTORY: 'Bulk_Export_History',
  REPORT_HISTORY: 'Report_History',
  FINE_RECORDS: 'Fine_Records',
  FINE_INVOICES: 'Fine_Invoices',
  FINE_IMPORT_HISTORY: 'Fine_Import_History',
  FINE_UNMATCHED: 'Fine_Unmatched',
  FINE_PAYMENTS: 'Fine_Payments',
  FINE_BLACK_POINTS: 'Fine_BlackPoints',
  FINE_TRANSFER_HISTORY: 'Fine_Transfer_History',
  FINE_AUDIT_LOG: 'Fine_Audit_Log',
  RIDER_ACCOUNT_AUDIT: 'Rider_Account_Audit',
  PASSWORD_RESET_REQUESTS: 'Password_Reset_Requests',
  RIDER_SESSIONS: 'Rider_Sessions',
  // FLEDX V2 Unified Fleet, Dispute & Push Notification Tabs
  BIKE_HISTORY: 'Bike_History',
  BIKE_DAMAGE: 'Bike_Damage',
  REPAIR_HISTORY: 'Repair_History',
  PARKING_TRANSFERS: 'Parking_Transfers',
  FINE_DISPUTES: 'Fine_Disputes',
  DEVICE_TOKENS: 'Device_Tokens'
};

var FLEDX_HEADERS = {
  Dashboard: ['Metric_Group', 'Metric_Name', 'Live_Value', 'Status_Indicator', 'Updated_At'],
  Riders: [
    'RiderID', 'FullName', 'Mobile', 'Email', 'Project', 'BikeBrand', 'BikeOwner',
    'WorkLocation', 'ProfilePhotoFileID', 'PINHash', 'Status', 'RegistrationDate', 'ApprovedBy',
    'ApprovalDate', 'RejectionReason', 'LastLogin', 'CreatedAt', 'UpdatedAt',
    'Is_Deleted', 'Deleted_At', 'Deleted_By', 'Delete_Reason',
    'ProfileLocked', 'ProfileUpdatedOnceAt'
  ],
  Bikes: [
    'BikeID', 'BikeBrand', 'BikeModel', 'RegistrationNumber', 'ChassisNumber',
    'EngineNumber', 'CurrentKM', 'BikeStatus', 'BikeOwner', 'WorkLocation', 'ParkingLocation',
    'MulkiyaFileID', 'MulkiyaExpiry', 'Mulkiya_Expiry_Date', 'Mulkiya_Status', 'Days_To_Expiry',
    'Mulkiya_Drive_File_ID', 'Mulkiya_View_Link', 'CreatedAt', 'UpdatedAt', 'Last_Updated_At',
    'Is_Deleted', 'Deleted_At', 'Deleted_By', 'Delete_Reason'
  ],
  Handover: [
    'HandoverID', 'RiderID', 'RiderName', 'BikeID', 'RegistrationNumber',
    'BikeBrand', 'BikeOwner', 'Project', 'WorkLocation', 'MulkiyaGiven', 'HelmetGiven',
    'BikePhotoFileID', 'HandoverDate', 'HandoverTime', 'AdminEmail', 'Remarks', 'CreatedAt'
  ],
  Receiving: [
    'ReceivingID', 'RiderID', 'RiderName', 'BikeID', 'RegistrationNumber',
    'ReceivingDate', 'ReceivingTime', 'MulkiyaReturned', 'HelmetReturned', 'BikeCondition',
    'DamageChecklist', 'MissingItemsChecklist', 'PenaltyProposed', 'PenaltyAmount', 'PenaltyReason',
    'NextBikeStatus', 'ParkingLocation', 'PhotoFileIDs', 'AdminEmail', 'Remarks', 'CreatedAt'
  ],
  Live_Assigned_Bikes: [
    'AssignmentID', 'RiderID', 'RiderName', 'BikeID', 'BikeBrand',
    'RegistrationNumber', 'WorkLocation', 'AssignedDate', 'AssignmentStatus', 'UpdatedAt'
  ],
  Bike_Inspections: [
    'InspectionID', 'BikeID', 'RegistrationNumber', 'BikeBrand', 'InspectionResult',
    'IssueChecklist', 'Description', 'Remarks', 'NextBikeStatus', 'PhotoFileIDs',
    'InspectedBy', 'InspectionDate', 'CreatedAt'
  ],
  Maintenance_History: [
    'MaintenanceID', 'BikeID', 'RegistrationNumber', 'InspectionID', 'IssueSummary',
    'Status', 'ReportedBy', 'ResolvedBy', 'ResolvedAt', 'ResolutionNotes', 'CreatedAt'
  ],
  Penalty_Records: [
    'PenaltyID', 'PenaltyDate', 'Source', 'ReferenceID', 'RiderID', 'RiderName', 'BikeID', 'RegistrationNumber',
    'ProposedAmount', 'FinalAmount', 'PaidAmount', 'OutstandingBalance', 'PaymentStatus',
    'Reason', 'Description', 'ApprovalStatus', 'RejectionReason', 'ProposedBy',
    'ReviewedBy', 'ReviewedAt', 'PaidAt', 'AdminRemarks', 'CreatedAt', 'UpdatedAt',
    'Is_Deleted', 'Deleted_At', 'Deleted_By', 'Delete_Reason'
  ],
  Documents: [
    'DocumentID', 'RiderID', 'BikeID', 'DocumentType', 'DriveFileID', 'File_ID',
    'Drive_View_Link', 'Drive_Download_Link', 'FileName', 'UploadDate', 'ExpiryDate',
    'ReviewStatus', 'Document_Status', 'IsReplaced', 'PreviousDocumentID', 'ReplacedByDocID',
    'ReplacedBy', 'ReplacedAt', 'AdminRemarks', 'ReviewedBy', 'ReviewedAt',
    'Is_Deleted', 'Deleted_At', 'Deleted_By', 'Delete_Reason'
  ],
  Drive_Files: [
    'File_ID', 'File_Name', 'Drive_File_ID', 'Drive_View_Link', 'Drive_Download_Link',
    'File_Type', 'Related_Record_ID', 'Related_Rider_ID', 'Related_Bike_ID',
    'Uploaded_By', 'Uploaded_At', 'Document_Status',
    'FILE_NAME', 'FILE_TYPE', 'DRIVE_FILE_ID', 'FILE_URL', 'UPLOAD_DATE',
    'BIKE_NUMBER', 'RIDER_ID', 'OIL_CHANGE_RECORD_ID', 'Upload_Status', 'Upload_Error'
  ],
  Oil_Change: [
    'Request_ID', 'Rider_ID', 'Bike_ID', 'Submitted_Current_KM', 'Last_Approved_Service_KM',
    'KM_Difference', 'Request_Date', 'Request_Time', 'Admin_Status', 'Admin_ID',
    'Admin_Approval_Date', 'Rejection_Reason', 'Mechanic_ID', 'Mechanic_Assigned_Date',
    'Service_Start_Time', 'Actual_Service_KM', 'Service_Completion_Date', 'Oil_Type',
    'Oil_Quantity', 'Service_Remarks', 'Invoice_Drive_File_ID', 'Final_Admin_Status',
    'Final_Admin_ID', 'Final_Approval_Date', 'Final_Rejection_Reason', 'Updated_At',
    'Workflow_Status', 'Rider_Name', 'Registration_Number', 'Mechanic_Name', 'Invoice_Number',
    'Invoice_ID', 'Parts_Total_AED', 'Labour_Charge_AED', 'Additional_Charges_AED',
    'Discount_AED', 'Grand_Total_AED',
    'FILE_NAME', 'FILE_TYPE', 'DRIVE_FILE_ID', 'FILE_URL', 'UPLOAD_DATE',
    'BIKE_NUMBER', 'RIDER_ID', 'OIL_CHANGE_RECORD_ID', 'Attached_Files_JSON', 'Attached_Files_Count'
  ],
  Oil_Change_Parts: [
    'Part_ID', 'Part_Name', 'Part_Code', 'Category', 'Bike_Brand', 'Description',
    'Unit_Price_AED', 'Active_Status', 'Created_By', 'Created_At', 'Updated_By', 'Updated_At',
    'Is_Deleted', 'Deleted_At', 'Deleted_By', 'Delete_Reason'
  ],
  Oil_Change_Part_Usage: [
    'Usage_ID', 'Request_ID', 'Invoice_ID', 'Bike_ID', 'Rider_ID', 'Mechanic_ID',
    'Part_ID', 'Part_Name_Snapshot', 'Category_Snapshot', 'Quantity',
    'Unit_Price_Snapshot_AED', 'Line_Total_AED', 'Is_Approved_Item', 'Created_At'
  ],
  Parts_Price_History: [
    'History_ID', 'Part_ID', 'Part_Name', 'Previous_Price_AED', 'New_Price_AED',
    'Reason', 'Changed_By', 'Changed_At'
  ],
  Rider_Part_Requests: [
    'Part_Req_ID', 'Rider_ID', 'Rider_Name', 'Bike_ID', 'Registration_Number',
    'Request_Type', 'Catalogue_Part_ID', 'Proposed_Part_Name', 'Proposed_Category',
    'Problem_Description', 'Photo_File_ID', 'Workflow_Status', 'Admin_ID',
    'Admin_Decision_Date', 'Approved_Part_ID', 'Approved_Official_Price_AED',
    'Rejection_Reason', 'Created_At', 'Updated_At'
  ],
  Repair_Requests: [
    'Repair_Req_ID', 'Rider_ID', 'Rider_Name', 'Bike_ID', 'Registration_Number',
    'Category', 'Issue_Summary', 'Description', 'Photo_File_ID', 'Part_Req_ID',
    'Workflow_Status', 'Admin_ID', 'Admin_Notes', 'Assigned_Mechanic_ID', 'Created_At', 'Updated_At'
  ],
  Other_Part_Requests: [
    'Other_Part_Req_ID', 'Request_ID', 'Mechanic_ID', 'Mechanic_Name', 'Bike_ID',
    'Rider_ID', 'Proposed_Part_Name', 'Category', 'Quantity', 'Proposed_Price_AED',
    'Justification', 'Workflow_Status', 'Admin_ID', 'Approved_Part_ID', 'Approved_Price_AED',
    'Rejection_Reason', 'Admin_Decision_Date', 'Created_At', 'Updated_At'
  ],
  Oil_Change_Invoices: [
    'Invoice_ID', 'Invoice_Number', 'Request_ID', 'Rider_ID', 'Rider_Name', 'Bike_ID',
    'Registration_Number', 'Mechanic_ID', 'Mechanic_Name', 'Service_Date',
    'Actual_Service_KM', 'Parts_Total_AED', 'Labour_Charge_AED', 'Additional_Charges_AED',
    'Discount_AED', 'Grand_Total_AED', 'Parts_Snapshot_JSON', 'Invoice_Status',
    'Drive_File_ID', 'Verified_By', 'Verified_At', 'Remarks', 'Created_At', 'Updated_At',
    'FILE_NAME', 'FILE_TYPE', 'DRIVE_FILE_ID', 'FILE_URL', 'UPLOAD_DATE',
    'BIKE_NUMBER', 'RIDER_ID', 'OIL_CHANGE_RECORD_ID', 'Attached_Files_JSON', 'Attached_Files_Count'
  ],
  Oil_Baseline_KM: [
    'BaselineID', 'BikeID', 'RegistrationNumber', 'OldKM', 'ServiceDate',
    'Notes', 'AddedBy', 'CreatedAt'
  ],
  Requests: [
    'RequestID', 'RiderID', 'RequestType', 'Description', 'RequestDate',
    'Status', 'AdminRemarks', 'UpdatedAt'
  ],
  Notifications: [
    'NotificationID', 'RiderID', 'Title', 'Message', 'NotificationType',
    'IsRead', 'CreatedAt'
  ],
  Chat_Messages: [
    'MessageID', 'ConversationID', 'RiderID', 'SenderType', 'MessageText',
    'AttachmentFileID', 'AttachmentType', 'SentAt', 'IsRead',
    'MessageType', 'Latitude', 'Longitude', 'Address', 'GoogleMapsUrl'
  ],
  Emergency_Alerts: [
    'AlertID', 'RiderID', 'RiderName', 'BikeID', 'RegistrationNumber',
    'AlertType', 'Description', 'MediaFileID', 'MediaType', 'Status',
    'AdminRemarks', 'CreatedAt',
    'Latitude', 'Longitude', 'Accuracy', 'Address', 'LocationTimestamp', 'GoogleMapsUrl', 'HasLocation'
  ],
  Team_Contacts: [
    'ContactID', 'NameEnglish', 'NameArabic', 'DepartmentEnglish', 'DepartmentArabic',
    'WhatsAppNumber', 'PhoneNumber', 'Status', 'DisplayOrder', 'CreatedAt'
  ],
  Mechanics: [
    'MechanicID', 'FullName', 'Mobile', 'Email', 'Workshop',
    'Specialization', 'Role', 'PIN', 'PasswordHash', 'Status',
    'IsActive', 'CreatedBy', 'LastLogin', 'ResetAt', 'CreatedAt', 'UpdatedAt',
    'Is_Deleted', 'Deleted_At', 'Deleted_By', 'Delete_Reason'
  ],
  Mechanic_Assignments: [
    'Assignment_ID', 'Request_ID', 'Bike_ID', 'Registration_Number', 'Rider_ID',
    'Mechanic_ID', 'Mechanic_Name', 'Assigned_By', 'Assigned_At', 'Assignment_Status',
    'Updated_At', 'Notes'
  ],
  Mechanic_Attendance: [
    'AttendanceID', 'MechanicID', 'MechanicName', 'Date', 'CheckInTime',
    'CheckOutTime', 'BreakStartTime', 'BreakEndTime', 'DutyHours', 'Status', 'CreatedAt'
  ],
  Mechanic_Jobs: [
    'JobID', 'MechanicID', 'MechanicName', 'BikeID', 'RegistrationNumber',
    'RiderID', 'RiderName', 'IssueSummary', 'AdminInstructions', 'Status',
    'RepairNotes', 'PhotoFileIDs', 'LaborCost', 'PartsCost', 'OilCost',
    'TotalInvoice', 'InvoiceNotes', 'AssignedDate', 'CompletedDate', 'CreatedAt'
  ],
  Mechanic_Overtime: [
    'OvertimeID', 'MechanicID', 'MechanicName', 'Date', 'StartTime',
    'EndTime', 'TotalHours', 'Reason', 'ApprovalStatus', 'ApprovedBy',
    'ApprovedAt', 'AdminRemarks', 'CreatedAt'
  ],
  Projects: ['ProjectID', 'ProjectName', 'IsActive', 'Is_Deleted', 'Deleted_At', 'Deleted_By', 'Delete_Reason'],
  Bike_Brands: ['BrandID', 'BrandName', 'IsActive', 'Is_Deleted', 'Deleted_At', 'Deleted_By', 'Delete_Reason'],
  Bike_Owners: ['OwnerID', 'OwnerName', 'IsActive', 'Is_Deleted', 'Deleted_At', 'Deleted_By', 'Delete_Reason'],
  Work_Locations: ['LocationID', 'LocationName', 'IsActive', 'Is_Deleted', 'Deleted_At', 'Deleted_By', 'Delete_Reason'],
  Settings: ['SettingKey', 'SettingValue', 'Description'],
  Admin_Users: [
    'AdminID', 'AdminName', 'AdminEmail', 'PasswordHash', 'PINHash', 'Role', 'IsActive', 'CreatedAt',
    'Account_Status', 'Permissions_JSON', 'Drive_Sharing_Status', 'Sheet_Sharing_Status',
    'Drive_Permission_ID', 'Sheet_Permission_ID', 'Drive_Share_Error', 'Sheet_Share_Error',
    'Approved_By', 'Approved_At', 'Last_Login', 'Last_Activity', 'Updated_At', 'Google_UID'
  ],
  Admin_Sessions: [
    'Session_ID', 'Admin_ID', 'Admin_Name', 'Admin_Email', 'Role', 'Token_Hash',
    'Device_Info', 'Status', 'Created_At', 'Last_Active_At', 'Refreshed_At', 'Expires_At',
    'Revoked_At', 'Revoked_By', 'Revoke_Reason'
  ],
  Admin_Login_History: [
    'History_ID', 'Admin_ID', 'Admin_Name', 'Admin_Email', 'Event_Type', 'Auth_Method',
    'Device_Info', 'Details', 'Timestamp'
  ],
  Sync_Queue: [
    'Event_ID', 'Entity_Type', 'Sheet_Tab', 'Record_ID', 'Operation', 'Version',
    'Idempotency_Key', 'Source_System', 'Created_By', 'Created_At', 'Updated_At',
    'Status', 'Retry_Count', 'Next_Retry_At', 'Last_Error', 'Synced_At'
  ],
  Sync_Audit: [
    'Audit_ID', 'Entity_Type', 'Record_ID', 'Action', 'Source_System', 'Actor', 'Status', 'Details', 'Timestamp'
  ],
  Sync_Conflicts: [
    'Conflict_ID', 'Entity_Type', 'Sheet_Tab', 'Record_ID', 'Field_Names',
    'Cloud_Updated_At', 'Sheet_Updated_At', 'Status', 'Resolution', 'Resolved_By', 'Resolved_At', 'Created_At'
  ],
  Sync_Deletions: [
    'Deletion_ID', 'Module_Name', 'Sheet_Tab', 'Record_ID', 'Deleted_By', 'Source_System',
    'Deletion_Mode', 'Reason', 'Deleted_At', 'Restored_At', 'Restored_By', 'Propagated_To_Sheets', 'Propagated_At'
  ],
  Activity_Logs: ['LogID', 'UserType', 'UserID', 'Action', 'Description', 'Timestamp'],
  Bulk_Import_History: ['ImportID', 'TargetModule', 'SourceType', 'DuplicateMode', 'TotalRows', 'ImportedCount', 'UpdatedCount', 'SkippedCount', 'FailedCount', 'ImportedBy', 'CreatedAt'],
  Bulk_Export_History: ['ExportID', 'ModuleName', 'Format', 'RowCount', 'ExportedBy', 'FiltersSummary', 'CreatedAt'],
  Report_History: ['ReportID', 'ReportName', 'Format', 'Preset', 'FromDate', 'ToDate', 'FiltersSummary', 'GeneratedBy', 'CreatedAt'],
  Fine_Records: [
    'Fine_ID', 'Import_ID', 'Invoice_Number', 'Reporting_Month', 'Reporting_Year', 'Reporting_Period', 'Original_Fine_Date',
    'Fine_Number', 'Status', 'Authority_Status', 'Black_Points', 'Black_Points_Expiry_Date', 'Source',
    'Plate_Number', 'Original_Plate_Number', 'Plate_Source', 'Plate_Color', 'Plate_Kind', 'Ticket_Type', 'Ticket_Time',
    'Discount_Rate', 'Discount_Expiry_Date', 'Amount', 'Late_Charges', 'Total_Amount', 'Total_Amount_After_Discount',
    'Fine_Location', 'Fine_Description', 'Driver_Traffic_File_Number', 'Vehicle_Owner_Traffic_File_Number',
    'Match_Status', 'Unmatched_Reason', 'Bike_ID', 'Bike_Number', 'Bike_Brand', 'Rider_ID', 'Rider_Name', 'Rider_Mobile',
    'Company_Name', 'Project_Name', 'Assignment_Start_Date', 'Assignment_End_Date',
    'FLEDX_Payment_Status', 'Payment_Verification_Status', 'Paid_Amount', 'Payment_Date', 'Payment_Reference', 'Payment_Rejection_Reason',
    'Transfer_Eligibility', 'Transfer_Status', 'Transfer_Date', 'Transfer_Reference', 'Transfer_Remarks',
    'Dispute_Status', 'Dispute_Reason', 'Admin_Remarks', 'Is_Deleted', 'Created_By', 'Created_At', 'Updated_At'
  ],
  Fine_Invoices: [
    'Invoice_ID', 'Invoice_Number', 'Fine_ID', 'Fine_Number', 'Import_ID', 'Reporting_Month', 'Reporting_Year', 'Reporting_Period',
    'Original_Fine_Date', 'Company_Name', 'Rider_ID', 'Rider_Name', 'Rider_Mobile', 'Bike_ID', 'Bike_Number', 'Bike_Brand', 'Project_Name',
    'Original_Amount_AED', 'Discount_Rate', 'Late_Charges_AED', 'Total_Amount_AED', 'Total_After_Discount_AED',
    'Black_Points', 'Black_Points_Expiry_Date', 'Transfer_Eligibility', 'Transfer_Status', 'Authority_Status', 'FLEDX_Payment_Status',
    'PDF_URL', 'Created_At', 'Updated_At'
  ],
  Fine_Import_History: [
    'Import_ID', 'File_Name', 'Worksheet_Name', 'Reporting_Month', 'Reporting_Year', 'Reporting_Period',
    'Total_Rows', 'Matched_Count', 'Unmatched_Count', 'Duplicate_Skipped_Count', 'Duplicate_Updated_Count', 'Invalid_Count',
    'Uploaded_By', 'Created_At'
  ],
  Fine_Unmatched: [
    'Unmatched_ID', 'Fine_ID', 'Import_ID', 'Fine_Number', 'Source', 'Plate_Number', 'Original_Fine_Date',
    'Reporting_Period', 'Amount_After_Discount_AED', 'Black_Points', 'Match_Status', 'Reason',
    'Resolution_Status', 'Resolved_Rider_ID', 'Resolved_Bike_ID', 'Resolved_By', 'Resolved_At', 'Created_At'
  ],
  Fine_Payments: [
    'Payment_ID', 'Fine_ID', 'Fine_Number', 'Invoice_Number', 'Rider_ID', 'Rider_Name', 'Bike_ID', 'Bike_Number',
    'Paid_Amount', 'Payment_Date', 'Payment_Reference', 'Receipt_File_ID', 'Receipt_Drive_File_ID', 'Receipt_URL',
    'Notes', 'Verification_Status', 'Rejection_Reason', 'Verified_By', 'Verified_At', 'Admin_Remarks', 'Created_At', 'Updated_At'
  ],
  Fine_BlackPoints: [
    'BP_ID', 'Fine_ID', 'Fine_Number', 'Invoice_Number', 'Rider_ID', 'Rider_Name', 'Bike_ID', 'Bike_Number',
    'Company_Name', 'Project_Name', 'Reporting_Period', 'Original_Fine_Date', 'Black_Points', 'Black_Points_Expiry_Date',
    'Transfer_Eligibility', 'Transfer_Status', 'Transfer_Date', 'Transfer_Reference', 'Transfer_Remarks', 'Updated_By', 'Updated_At'
  ],
  Fine_Transfer_History: [
    'Transfer_ID', 'Fine_ID', 'Fine_Number', 'Rider_ID', 'Rider_Name', 'Bike_Number', 'Black_Points',
    'Previous_State', 'Transfer_Eligibility', 'Transfer_Status', 'Transfer_Date', 'Transfer_Reference', 'Remarks', 'Updated_By', 'Created_At'
  ],
  Fine_Audit_Log: [
    'Audit_ID', 'Fine_ID', 'Fine_Number', 'Action', 'Performed_By', 'Details', 'Previous_Value', 'New_Value', 'Created_At'
  ],
  Rider_Account_Audit: [
    'Audit_ID', 'Rider_ID', 'Action', 'Previous_Status', 'New_Status', 'Performed_By', 'Reason', 'Created_At'
  ],
  Password_Reset_Requests: [
    'Reset_ID', 'Rider_ID', 'Rider_Name', 'Mobile', 'Delivery_Channel', 'Code_Hash', 'Status',
    'Attempt_Count', 'Expires_At', 'Created_At', 'Processed_By', 'Used_At', 'Remarks'
  ],
  Rider_Sessions: [
    'Session_ID', 'Rider_ID', 'Token_Hash', 'Device_Info', 'Status', 'Created_At', 'Last_Active_At', 'Expires_At',
    'Revoked_At', 'Revoked_By', 'Revoke_Reason'
  ],
  Bike_History: [
    'History_ID', 'BikeID', 'RegistrationNumber', 'Event_Type', 'Event_Date', 'Reference_ID',
    'RiderID', 'RiderName', 'Mechanic_ID', 'Mechanic_Name', 'From_Location', 'To_Location',
    'From_Status', 'To_Status', 'Odometer_KM', 'Summary', 'Details', 'PhotoFileIDs',
    'created_at', 'updated_at', 'updated_by'
  ],
  Bike_Damage: [
    'Damage_ID', 'BikeID', 'RegistrationNumber', 'RiderID', 'RiderName', 'Damage_Date',
    'Severity', 'Damage_Areas', 'Description', 'Action_Required', 'NextBikeStatus',
    'PhotoFileIDs', 'Status', 'Reported_By', 'Resolved_By', 'Resolved_At',
    'created_at', 'updated_at', 'updated_by', 'Is_Deleted'
  ],
  Repair_History: [
    'Repair_History_ID', 'Repair_Req_ID', 'Job_ID', 'BikeID', 'RegistrationNumber',
    'RiderID', 'RiderName', 'Mechanic_ID', 'Mechanic_Name', 'Repair_Date',
    'Work_Summary', 'Parts_Used', 'Odometer_KM', 'Labor_Cost_AED', 'Parts_Cost_AED',
    'Total_Cost_AED', 'Before_Photo_FileIDs', 'After_Photo_FileIDs', 'Repair_Status',
    'Remarks', 'created_at', 'updated_at', 'updated_by'
  ],
  Parking_Transfers: [
    'Transfer_ID', 'BikeID', 'RegistrationNumber', 'From_Parking', 'To_Parking',
    'From_Location', 'To_Location', 'Transfer_Date', 'Transfer_Time', 'Reason',
    'Condition_Notes', 'PhotoFileIDs', 'Transferred_By', 'created_at', 'updated_at', 'updated_by'
  ],
  Fine_Disputes: [
    'Dispute_ID', 'Fine_ID', 'Fine_Number', 'Plate_Number', 'Bike_ID', 'Rider_ID',
    'Rider_Name', 'Rider_Mobile', 'Project_Name', 'Fine_Amount_AED', 'Fine_Date',
    'Reason', 'Explanation', 'Supporting_Photo_FileIDs', 'Status', 'Admin_Reply',
    'Internal_Notes', 'Reviewed_By', 'Reviewed_At', 'Status_History_JSON',
    'created_at', 'updated_at', 'updated_by', 'Is_Deleted'
  ],
  Device_Tokens: [
    'Token_ID', 'User_Type', 'User_ID', 'Device_Token', 'Platform', 'App_Scope',
    'Device_Label', 'Is_Active', 'Last_Seen_At', 'created_at', 'updated_at', 'updated_by'
  ]
};

var ADMIN_SESSION_LIFETIME_MS = 30 * 24 * 60 * 60 * 1000; // 30 days sliding session

var PROP_KEYS = {
  SPREADSHEET_ID: 'FLEDX_SPREADSHEET_ID',
  ROOT_FOLDER_ID: 'FLEDX_ROOT_FOLDER_ID',
  RIDER_PROFILE_FOLDER_ID: 'FLEDX_RIDER_PROFILE_PHOTOS_FOLDER_ID',
  BIKE_PHOTOS_FOLDER_ID: 'FLEDX_BIKE_PHOTOS_FOLDER_ID',
  INSPECTION_FOLDER_ID: 'FLEDX_INSPECTION_PHOTOS_FOLDER_ID',
  RECEIVING_FOLDER_ID: 'FLEDX_RECEIVING_PHOTOS_FOLDER_ID',
  HANDOVER_FOLDER_ID: 'FLEDX_HANDOVER_PHOTOS_FOLDER_ID',
  DOCS_FOLDER_ID: 'FLEDX_RIDER_DOCS_FOLDER_ID',
  MULKIYA_FOLDER_ID: 'FLEDX_MULKIYA_FOLDER_ID',
  CHAT_FOLDER_ID: 'FLEDX_CHAT_FOLDER_ID',
  INVOICES_FOLDER_ID: 'FLEDX_OIL_INVOICES_FOLDER_ID',
  OIL_CHANGE_INVOICES_FOLDER_ID: 'FLEDX_OIL_CHANGE_INVOICES_FOLDER_ID',
  PARTS_REQUEST_PHOTOS_FOLDER_ID: 'FLEDX_PARTS_REQUEST_PHOTOS_FOLDER_ID',
  REPAIR_REQUEST_PHOTOS_FOLDER_ID: 'FLEDX_REPAIR_REQUEST_PHOTOS_FOLDER_ID',
  EMERGENCY_ALERTS_FOLDER_ID: 'FLEDX_EMERGENCY_ALERTS_FOLDER_ID',
  SESSION_SECRET: 'FLEDX_SESSION_SECRET',
  CLOUD_WEBHOOK_URL: 'FLEDX_CLOUD_WEBHOOK_URL',
  PROCESSED_KEYS_CACHE: 'FLEDX_PROCESSED_KEYS'
};

var MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB
var ALLOWED_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'application/pdf'
];

var DEFAULT_CENTRAL_SPREADSHEET_ID = '1VqPmA_P8tn2XsDZEegXUuKRbo4wGNStilxuPuduVIaQ';

function getProp_(key) {
  return PropertiesService.getScriptProperties().getProperty(key);
}

function setProp_(key, val) {
  PropertiesService.getScriptProperties().setProperty(key, val);
}

var _cachedSpreadsheetId_ = '';
var _cachedSpreadsheet_ = null;
var _cachedSheetsByName_ = {};
var _ensuredHeadersByName_ = {};

function getSpreadsheet_() {
  if (_cachedSpreadsheet_) return _cachedSpreadsheet_;
  if (!_cachedSpreadsheetId_) {
    var storedId = getProp_(PROP_KEYS.SPREADSHEET_ID);
    var id = storedId || DEFAULT_CENTRAL_SPREADSHEET_ID;
    if (!id || id === '1MvA0FjqNdNYCQQnduEBrrdiIxMdIhm-Ohk-dBhoBgy4') {
      id = DEFAULT_CENTRAL_SPREADSHEET_ID;
      setProp_(PROP_KEYS.SPREADSHEET_ID, id);
    } else if (!storedId) {
      setProp_(PROP_KEYS.SPREADSHEET_ID, id);
    }
    _cachedSpreadsheetId_ = id;
  }
  _cachedSpreadsheet_ = SpreadsheetApp.openById(_cachedSpreadsheetId_);
  return _cachedSpreadsheet_;
}

function getSheetCached_(sheetName) {
  if (Object.prototype.hasOwnProperty.call(_cachedSheetsByName_, sheetName)) {
    return _cachedSheetsByName_[sheetName];
  }
  var ss = getSpreadsheet_();
  var sheet = ss.getSheetByName(sheetName) || null;
  _cachedSheetsByName_[sheetName] = sheet;
  return sheet;
}

function jsonOk_(message, data) {
  return ContentService
    .createTextOutput(JSON.stringify({
      success: true,
      message: message || 'Operation successful',
      data: data === undefined ? null : data
    }))
    .setMimeType(ContentService.MimeType.JSON);
}

function jsonErr_(message, data) {
  return ContentService
    .createTextOutput(JSON.stringify({
      success: false,
      message: message || 'Operation failed',
      data: data === undefined ? null : data
    }))
    .setMimeType(ContentService.MimeType.JSON);
}


/****************************************
 * MODULE: Utils.gs
 ****************************************/

/**
 * FLEDX DELIVERY SERVICE — Security, Hashing, Sessions, LockService & Sheet Utilities
 */

function nowDubai_() {
  return Utilities.formatDate(new Date(), 'Asia/Dubai', 'yyyy-MM-dd HH:mm:ss');
}

function todayDubai_() {
  return Utilities.formatDate(new Date(), 'Asia/Dubai', 'yyyy-MM-dd');
}

function generateId_(prefix) {
  var stamp = Utilities.formatDate(new Date(), 'Asia/Dubai', 'yyyyMMddHHmmss');
  var rand = Math.floor(1000 + Math.random() * 9000);
  return prefix + '-' + stamp + '-' + rand;
}

/**
 * Salted SHA-256 hash: salt$hexDigest
 */
function hashSecret_(plain) {
  var salt = Utilities.getUuid().replace(/-/g, '').substring(0, 16);
  var raw = Utilities.computeDigest(
    Utilities.DigestAlgorithm.SHA_256,
    salt + ':' + String(plain),
    Utilities.Charset.UTF_8
  );
  return salt + '$' + bytesToHex_(raw);
}

function verifySecret_(plain, storedHash) {
  if (!storedHash || String(storedHash).indexOf('$') === -1) return false;
  var parts = String(storedHash).split('$');
  var salt = parts[0];
  var expected = parts[1];
  var raw = Utilities.computeDigest(
    Utilities.DigestAlgorithm.SHA_256,
    salt + ':' + String(plain),
    Utilities.Charset.UTF_8
  );
  var actual = bytesToHex_(raw);
  // Constant-time-style comparison
  if (actual.length !== expected.length) return false;
  var diff = 0;
  for (var i = 0; i < actual.length; i++) {
    diff |= actual.charCodeAt(i) ^ expected.charCodeAt(i);
  }
  return diff === 0;
}

function bytesToHex_(bytes) {
  return bytes.map(function (b) {
    var v = (b < 0 ? b + 256 : b).toString(16);
    return v.length === 1 ? '0' + v : v;
  }).join('');
}

function hashSessionToken_(token) {
  var raw = Utilities.computeDigest(
    Utilities.DigestAlgorithm.SHA_256,
    String(token || ''),
    Utilities.Charset.UTF_8
  );
  return bytesToHex_(raw);
}

function parseSessionExpiryMs_(val) {
  if (typeof val === 'number' && isFinite(val)) return val;
  if (val instanceof Date && !isNaN(val.getTime())) return val.getTime();
  var str = String(val || '').trim();
  if (!str) return 0;
  if (/^\d+$/.test(str)) return Number(str);
  var parsed = Date.parse(str);
  if (!isNaN(parsed)) return parsed;
  // Dubai local format 'yyyy-MM-dd HH:mm:ss'
  var m = str.match(/^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2}):(\d{2})/);
  if (m) {
    return Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]), Number(m[4]) - 4, Number(m[5]), Number(m[6]));
  }
  return 0;
}

function findAdminAccountByIdentifier_(identifier) {
  var q = String(identifier || '').trim().toLowerCase();
  if (!q) return null;
  var rows = getAllRows_(FLEDX_SHEETS.ADMIN_USERS);
  for (var i = 0; i < rows.length; i++) {
    var r = rows[i];
    if (
      String(r.AdminEmail || '').trim().toLowerCase() === q ||
      String(r.AdminName || '').trim().toLowerCase() === q ||
      String(r.AdminID || '').trim().toLowerCase() === q
    ) {
      return r;
    }
  }
  return null;
}

function recordAdminLoginHistory_(adminObj, eventType, authMethod, deviceInfo, details) {
  try {
    ensureSheetWithHeaders_(FLEDX_SHEETS.ADMIN_LOGIN_HISTORY);
    appendRowObj_(FLEDX_SHEETS.ADMIN_LOGIN_HISTORY, {
      History_ID: generateId_('ALH'),
      Admin_ID: adminObj ? (adminObj.AdminID || '') : '',
      Admin_Name: adminObj ? (adminObj.AdminName || '') : '',
      Admin_Email: adminObj ? (adminObj.AdminEmail || '') : '',
      Event_Type: eventType || 'LOGIN_SUCCESS',
      Auth_Method: authMethod || 'PASSWORD',
      Device_Info: String(deviceInfo || 'Google Apps Script'),
      Details: String(details || ''),
      Timestamp: nowDubai_()
    });
  } catch (e) {}
}

/**
 * Unpredictable server-side session tokens with persistent Sheet recovery for Admins (30-day sliding expiry).
 */
function createSession_(type, subjectId, extra) {
  var token = Utilities.base64EncodeWebSafe(
    Utilities.computeDigest(
      Utilities.DigestAlgorithm.SHA_256,
      Utilities.getUuid() + ':' + Date.now() + ':' + Math.random()
    )
  ) + '.' + Utilities.getUuid().replace(/-/g, '');
  var nowMs = Date.now();
  var lifetime = String(type || '').toUpperCase() === 'ADMIN'
    ? (typeof ADMIN_SESSION_LIFETIME_MS !== 'undefined' ? ADMIN_SESSION_LIFETIME_MS : 30 * 24 * 60 * 60 * 1000)
    : 24 * 60 * 60 * 1000;
  var expiresAt = nowMs + lifetime;
  var sessionId = generateId_('ASESS');
  var metaExtra = extra || {};
  metaExtra.sessionId = sessionId;

  var sessionObj = {
    type: type,
    subjectId: subjectId,
    extra: metaExtra,
    sessionId: sessionId,
    expiresAt: expiresAt
  };
  PropertiesService.getScriptProperties().setProperty('SESS_' + token, JSON.stringify(sessionObj));

  if (String(type || '').toUpperCase() === 'ADMIN') {
    try {
      ensureSheetWithHeaders_(FLEDX_SHEETS.ADMIN_SESSIONS);
      var nowStr = nowDubai_();
      appendRowObj_(FLEDX_SHEETS.ADMIN_SESSIONS, {
        Session_ID: sessionId,
        Admin_ID: String(subjectId || ''),
        Admin_Name: String(metaExtra.adminName || ''),
        Admin_Email: String(metaExtra.email || ''),
        Role: String(metaExtra.role || ''),
        Token_Hash: hashSessionToken_(token),
        Device_Info: String(metaExtra.deviceInfo || 'Admin Web'),
        Status: 'ACTIVE',
        Created_At: nowStr,
        Last_Active_At: nowStr,
        Refreshed_At: nowStr,
        Expires_At: new Date(expiresAt).toISOString(),
        Revoked_At: '',
        Revoked_By: '',
        Revoke_Reason: ''
      });
    } catch (e) {}
  }

  return { token: token, expiresAt: expiresAt, sessionId: sessionId };
}

function getSession_(token) {
  if (!token) return null;
  var tokStr = String(token || '').trim();
  if (!tokStr) return null;
  var props = PropertiesService.getScriptProperties();
  var raw = props.getProperty('SESS_' + tokStr);
  if (raw) {
    try {
      var parsed = JSON.parse(raw);
      if (Date.now() > Number(parsed.expiresAt || 0)) {
        props.deleteProperty('SESS_' + tokStr);
        return null;
      }
      if (String(parsed.type || '').toUpperCase() === 'ADMIN' && parsed.sessionId) {
        var sheetSess = findRowObj_(FLEDX_SHEETS.ADMIN_SESSIONS, 'Session_ID', parsed.sessionId);
        if (sheetSess && String(sheetSess.Status || '').toUpperCase() !== 'ACTIVE') {
          props.deleteProperty('SESS_' + tokStr);
          return null;
        }
      }
      return parsed;
    } catch (e) {
      return null;
    }
  }

  // Fallback recovery from persistent Admin_Sessions sheet tab (survives PropertiesService eviction)
  try {
    var tokenHash = hashSessionToken_(tokStr);
    var rows = getAllRows_(FLEDX_SHEETS.ADMIN_SESSIONS);
    for (var i = rows.length - 1; i >= 0; i--) {
      var r = rows[i];
      if (String(r.Token_Hash || '').trim() === tokenHash) {
        if (String(r.Status || '').toUpperCase() !== 'ACTIVE') return null;
        var expMs = parseSessionExpiryMs_(r.Expires_At);
        if (!expMs || Date.now() > expMs) {
          updateRowObj_(FLEDX_SHEETS.ADMIN_SESSIONS, r._rowIndex, {
            Status: 'EXPIRED',
            Revoked_At: nowDubai_(),
            Revoke_Reason: 'Session expired'
          });
          return null;
        }
        var recovered = {
          type: 'ADMIN',
          subjectId: r.Admin_ID,
          sessionId: r.Session_ID,
          extra: {
            role: r.Role,
            email: r.Admin_Email,
            adminName: r.Admin_Name,
            sessionId: r.Session_ID
          },
          expiresAt: expMs
        };
        props.setProperty('SESS_' + tokStr, JSON.stringify(recovered));
        return recovered;
      }
    }
  } catch (err) {}
  return null;
}

function refreshAdminSession_(token, deviceInfo) {
  var sess = getSession_(token);
  if (!sess || sess.type !== 'ADMIN') {
    return null;
  }
  var lifetime = typeof ADMIN_SESSION_LIFETIME_MS !== 'undefined' ? ADMIN_SESSION_LIFETIME_MS : 30 * 24 * 60 * 60 * 1000;
  var newExpiresAt = Date.now() + lifetime;
  sess.expiresAt = newExpiresAt;
  PropertiesService.getScriptProperties().setProperty('SESS_' + token, JSON.stringify(sess));

  var nowStr = nowDubai_();
  var tokenHash = hashSessionToken_(token);
  var rows = getAllRows_(FLEDX_SHEETS.ADMIN_SESSIONS);
  for (var i = 0; i < rows.length; i++) {
    if (String(rows[i].Token_Hash || '') === tokenHash || (sess.sessionId && String(rows[i].Session_ID || '') === String(sess.sessionId))) {
      updateRowObj_(FLEDX_SHEETS.ADMIN_SESSIONS, rows[i]._rowIndex, {
        Last_Active_At: nowStr,
        Refreshed_At: nowStr,
        Expires_At: new Date(newExpiresAt).toISOString(),
        Device_Info: deviceInfo ? String(deviceInfo) : rows[i].Device_Info
      });
      break;
    }
  }
  return { token: token, expiresAt: newExpiresAt, sessionId: sess.sessionId || '' };
}

function revokeSession_(token, actor, reason) {
  if (!token) return;
  var tokStr = String(token || '').trim();
  PropertiesService.getScriptProperties().deleteProperty('SESS_' + tokStr);
  try {
    var tokenHash = hashSessionToken_(tokStr);
    var rows = getAllRows_(FLEDX_SHEETS.ADMIN_SESSIONS);
    var nowStr = nowDubai_();
    for (var i = 0; i < rows.length; i++) {
      if (String(rows[i].Token_Hash || '') === tokenHash && String(rows[i].Status || '').toUpperCase() === 'ACTIVE') {
        updateRowObj_(FLEDX_SHEETS.ADMIN_SESSIONS, rows[i]._rowIndex, {
          Status: 'REVOKED',
          Revoked_At: nowStr,
          Revoked_By: String(actor || 'ADMIN'),
          Revoke_Reason: String(reason || 'Signed out')
        });
      }
    }
  } catch (e) {}
}

function purgeSubjectSessions_(subjectId, actor, reason) {
  var target = String(subjectId || '').trim().toUpperCase();
  if (!target) return 0;
  var revokedCount = 0;
  var props = PropertiesService.getScriptProperties();
  var all = props.getProperties();
  var keys = Object.keys(all);
  for (var i = 0; i < keys.length; i++) {
    var k = keys[i];
    if (k.indexOf('SESS_') === 0) {
      try {
        var parsed = JSON.parse(all[k]);
        if (String(parsed.subjectId || '').toUpperCase() === target) {
          props.deleteProperty(k);
        }
      } catch (e) {}
    }
  }
  try {
    var rows = getAllRows_(FLEDX_SHEETS.ADMIN_SESSIONS);
    var nowStr = nowDubai_();
    for (var j = 0; j < rows.length; j++) {
      if (String(rows[j].Admin_ID || '').trim().toUpperCase() === target && String(rows[j].Status || '').toUpperCase() === 'ACTIVE') {
        updateRowObj_(FLEDX_SHEETS.ADMIN_SESSIONS, rows[j]._rowIndex, {
          Status: 'REVOKED',
          Revoked_At: nowStr,
          Revoked_By: String(actor || target),
          Revoke_Reason: String(reason || 'Logout all devices')
        });
        revokedCount++;
      }
    }
  } catch (err) {}
  return revokedCount;
}

function findMechanicById_(mechId) {
  var target = String(mechId || '').trim().toUpperCase();
  if (!target) return null;
  var rows = getAllRows_(FLEDX_SHEETS.MECHANICS);
  for (var i = 0; i < rows.length; i++) {
    if (String(rows[i].MechanicID || '').trim().toUpperCase() === target) {
      return rows[i];
    }
  }
  return null;
}

function requireRiderSession_(payload) {
  var sess = getSession_(payload && payload.token);
  if (!sess || sess.type !== 'RIDER') {
    throw new Error('UNAUTHORIZED: Invalid or expired rider session.');
  }
  var rider = findRowObj_(FLEDX_SHEETS.RIDERS, 'RiderID', sess.subjectId);
  if (!rider || rider.Status !== 'APPROVED') {
    throw new Error('UNAUTHORIZED: Rider account is not approved.');
  }
  return { rider: rider, session: sess };
}

function requireAdminSession_(payload, allowedRoles) {
  var sess = getSession_(payload && payload.token);
  if (!sess || sess.type !== 'ADMIN') {
    throw new Error('UNAUTHORIZED: Invalid or expired admin session.');
  }
  var admin = findRowObj_(FLEDX_SHEETS.ADMIN_USERS, 'AdminID', sess.subjectId);
  if (!admin && sess.extra && sess.extra.email) {
    admin = findRowObj_(FLEDX_SHEETS.ADMIN_USERS, 'AdminEmail', sess.extra.email);
  }
  if (!admin || String(admin.IsActive).toUpperCase() !== 'TRUE') {
    throw new Error('UNAUTHORIZED: Admin account is inactive.');
  }
  if (allowedRoles && allowedRoles.indexOf(admin.Role) === -1) {
    throw new Error('FORBIDDEN: Insufficient role permissions.');
  }
  return { admin: admin, session: sess };
}

function requireMechanicSession_(payload) {
  var sess = getSession_(payload && payload.token);
  if (!sess || sess.type !== 'MECHANIC') {
    throw new Error('UNAUTHORIZED: Invalid or expired mechanic session.');
  }
  var mech = findMechanicById_(sess.subjectId);
  if (!mech || String(mech.Status || '').toUpperCase() !== 'APPROVED' || String(mech.IsActive || 'TRUE').toUpperCase() === 'FALSE') {
    throw new Error('UNAUTHORIZED: Mechanic account is not approved or active.');
  }
  return { mechanic: sanitizeMechanic_(mech), session: sess };
}

function requireOilMechanicSession_(payload) {
  var sess = getSession_(payload && payload.token);
  if (!sess || sess.type !== 'OIL_MECHANIC') {
    throw new Error('UNAUTHORIZED: Invalid or expired oil change mechanic session.');
  }
  var mech = findMechanicById_(sess.subjectId);
  if (
    !mech ||
    String(mech.Role || '').toUpperCase() !== 'OIL_CHANGE_MECHANIC' ||
    String(mech.Status || '').toUpperCase() !== 'APPROVED' ||
    String(mech.IsActive || 'TRUE').toUpperCase() === 'FALSE'
  ) {
    throw new Error('UNAUTHORIZED: Oil Change Mechanic account is inactive or unauthorized.');
  }
  return { mechanic: sanitizeMechanic_(mech), session: sess };
}

function requireOilJobMechanicSession_(payload) {
  var sess = getSession_(payload && payload.token);
  if (!sess || (sess.type !== 'OIL_MECHANIC' && sess.type !== 'MECHANIC')) {
    throw new Error('UNAUTHORIZED: Invalid or expired mechanic session.');
  }
  var mech = findMechanicById_(sess.subjectId);
  if (!mech || String(mech.Status || '').toUpperCase() !== 'APPROVED' || String(mech.IsActive || 'TRUE').toUpperCase() === 'FALSE') {
    throw new Error('UNAUTHORIZED: Mechanic account is inactive or unapproved.');
  }
  return { mechanic: sanitizeMechanic_(mech), session: sess };
}

function withLock_(fn) {
  var lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    return fn();
  } finally {
    lock.releaseLock();
  }
}

function getAllRows_(sheetName) {
  var sheet = getSheetCached_(sheetName);
  if (!sheet || sheet.getLastRow() <= 1) return [];
  var values = sheet.getDataRange().getValues();
  var headers = values[0];
  var result = [];
  for (var r = 1; r < values.length; r++) {
    var row = values[r];
    if (row.join('') === '') continue;
    var obj = { _rowIndex: r + 1 };
    for (var c = 0; c < headers.length; c++) {
      obj[headers[c]] = row[c];
    }
    result.push(obj);
  }
  return result;
}

function ensureSheetWithHeaders_(sheetName) {
  if (_ensuredHeadersByName_[sheetName]) {
    var cached = getSheetCached_(sheetName);
    if (cached) return cached;
  }
  var ss = getSpreadsheet_();
  var sheet = getSheetCached_(sheetName);
  var headers = FLEDX_HEADERS[sheetName] || [];
  if (!sheet) {
    sheet = ss.insertSheet(sheetName);
    _cachedSheetsByName_[sheetName] = sheet;
  }
  if (headers.length === 0) {
    _ensuredHeadersByName_[sheetName] = true;
    return sheet;
  }
  var lastRow = sheet.getLastRow();
  var lastCol = sheet.getLastColumn();
  if (lastRow === 0 || lastCol === 0) {
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
    sheet.getRange(1, 1, 1, headers.length).setFontWeight('bold').setBackground('#102139').setFontColor('#FFFFFF');
    sheet.setFrozenRows(1);
    _ensuredHeadersByName_[sheetName] = true;
    return sheet;
  }
  var row1 = sheet.getRange(1, 1, 1, lastCol).getValues()[0].map(function (h) { return String(h || '').trim(); });
  var existingSet = {};
  for (var i = 0; i < row1.length; i++) {
    if (row1[i]) existingSet[row1[i]] = true;
  }
  var missing = [];
  for (var j = 0; j < headers.length; j++) {
    if (!existingSet[headers[j]]) missing.push(headers[j]);
  }
  if (missing.length > 0) {
    var startCol = row1.length + 1;
    while (startCol > 1 && !row1[startCol - 2]) startCol--;
    sheet.getRange(1, startCol, 1, missing.length).setValues([missing]);
    sheet.getRange(1, startCol, 1, missing.length).setFontWeight('bold').setBackground('#102139').setFontColor('#FFFFFF');
  }
  _ensuredHeadersByName_[sheetName] = true;
  return sheet;
}

function findRowObj_(sheetName, keyCol, keyVal) {
  var rows = getAllRows_(sheetName);
  var target = String(keyVal || '').trim();
  var ci = keyCol === 'AdminEmail' || keyCol === 'AdminName' || keyCol === 'AdminID' || keyCol === 'RiderID' || keyCol === 'BikeID' || keyCol === 'MechanicID';
  for (var i = 0; i < rows.length; i++) {
    var cell = String(rows[i][keyCol] || '').trim();
    if (ci ? cell.toLowerCase() === target.toLowerCase() : cell === target) {
      return rows[i];
    }
  }
  return null;
}

function appendRowObj_(sheetName, obj) {
  var sheet = ensureSheetWithHeaders_(sheetName);
  var lastCol = sheet.getLastColumn();
  var headers = lastCol > 0
    ? sheet.getRange(1, 1, 1, lastCol).getValues()[0].map(function (h) { return String(h || '').trim(); })
    : (FLEDX_HEADERS[sheetName] || Object.keys(obj));
  var row = headers.map(function (h) {
    return obj[h] !== undefined && obj[h] !== null ? obj[h] : '';
  });
  sheet.appendRow(row);
}

function updateRowObj_(sheetName, rowIndex, updates) {
  var sheet = ensureSheetWithHeaders_(sheetName);
  var lastCol = sheet.getLastColumn();
  var headers = lastCol > 0
    ? sheet.getRange(1, 1, 1, lastCol).getValues()[0].map(function (h) { return String(h || '').trim(); })
    : (FLEDX_HEADERS[sheetName] || []);
  if (headers.length === 0) return;
  var range = sheet.getRange(rowIndex, 1, 1, headers.length);
  var current = range.getValues()[0];
  for (var c = 0; c < headers.length; c++) {
    var key = headers[c];
    if (updates[key] !== undefined) {
      current[c] = updates[key];
    }
  }
  range.setValues([current]);
}

function getSettingsMap_() {
  var rows = getAllRows_(FLEDX_SHEETS.SETTINGS);
  var map = {};
  for (var i = 0; i < rows.length; i++) {
    map[rows[i].SettingKey] = rows[i].SettingValue;
  }
  return map;
}

function logActivity_(userType, userId, action, description) {
  appendRowObj_(FLEDX_SHEETS.ACTIVITY_LOGS, {
    LogID: generateId_('LOG'),
    UserType: userType,
    UserID: userId,
    Action: action,
    Description: description,
    Timestamp: nowDubai_()
  });
}

function createNotification_(riderId, title, message, type) {
  appendRowObj_(FLEDX_SHEETS.NOTIFICATIONS, {
    NotificationID: generateId_('NTF'),
    RiderID: riderId,
    Title: title,
    Message: message,
    NotificationType: type || 'INFO',
    IsRead: 'FALSE',
    CreatedAt: nowDubai_()
  });
}

function sanitizeRider_(r) {
  if (!r) return null;
  var copy = {};
  var keys = Object.keys(r);
  for (var i = 0; i < keys.length; i++) {
    var k = keys[i];
    if (k !== 'PINHash' && k !== '_rowIndex') {
      copy[k] = r[k];
    }
  }
  copy.ProfileLocked = String(copy.ProfileLocked || '').trim().toUpperCase() === 'TRUE' ? 'TRUE' : 'FALSE';
  copy.ProfileUpdatedOnceAt = String(copy.ProfileUpdatedOnceAt || '');
  return copy;
}

function sanitizeMechanic_(m) {
  if (!m) return null;
  var copy = {};
  var keys = Object.keys(m);
  for (var i = 0; i < keys.length; i++) {
    var k = keys[i];
    if (k !== 'PIN' && k !== 'PasswordHash' && k !== '_rowIndex') {
      copy[k] = m[k];
    }
  }
  return copy;
}

function sanitizeOilChangeForMechanic_(row) {
  if (!row) return null;
  var copy = {};
  var keys = Object.keys(row);
  for (var i = 0; i < keys.length; i++) {
    var k = keys[i];
    if (k !== 'RiderPhotoFileID' && k !== 'Admin_ID' && k !== 'Final_Admin_ID' && k !== '_rowIndex') {
      copy[k] = row[k];
    }
  }
  return copy;
}

function upsertOilMechanicAssignment_(params) {
  var rows = getAllRows_(FLEDX_SHEETS.MECHANIC_ASSIGNMENTS);
  var ts = nowDubai_();
  var targetMech = String(params.mechId || '').trim().toUpperCase();
  for (var i = 0; i < rows.length; i++) {
    var row = rows[i];
    if (String(row.Request_ID) === String(params.requestId) && String(row.Mechanic_ID).toUpperCase() === targetMech && String(row.Assignment_Status) !== 'REASSIGNED') {
      var upd = { Assignment_Status: params.assignmentStatus, Updated_At: ts };
      if (params.notes !== undefined) upd.Notes = params.notes;
      updateRowObj_(FLEDX_SHEETS.MECHANIC_ASSIGNMENTS, row._rowIndex, upd);
      return findRowObj_(FLEDX_SHEETS.MECHANIC_ASSIGNMENTS, 'Assignment_ID', row.Assignment_ID);
    }
  }
  for (var j = 0; j < rows.length; j++) {
    if (String(rows[j].Request_ID) === String(params.requestId) && String(rows[j].Assignment_Status) !== 'REASSIGNED') {
      updateRowObj_(FLEDX_SHEETS.MECHANIC_ASSIGNMENTS, rows[j]._rowIndex, { Assignment_Status: 'REASSIGNED', Updated_At: ts });
    }
  }
  var rec = {
    Assignment_ID: generateId_('MAS'),
    Request_ID: params.requestId,
    Bike_ID: params.bikeId,
    Registration_Number: params.registrationNumber,
    Rider_ID: params.riderId,
    Mechanic_ID: targetMech,
    Mechanic_Name: params.mechName,
    Assigned_By: params.assignedBy,
    Assigned_At: ts,
    Assignment_Status: params.assignmentStatus,
    Updated_At: ts,
    Notes: params.notes || ''
  };
  appendRowObj_(FLEDX_SHEETS.MECHANIC_ASSIGNMENTS, rec);
  return rec;
}

function savePrivateDriveFile_(rootPropKey, subfolderName, fileName, mimeType, base64Data) {
  if (ALLOWED_MIME_TYPES.indexOf(mimeType) === -1) {
    throw new Error('Invalid file type. Allowed: JPEG, PNG, WEBP, PDF.');
  }
  var cleanB64 = String(base64Data || '');
  if (cleanB64.indexOf(',') !== -1) cleanB64 = cleanB64.split(',')[1];
  var bytes = Utilities.base64Decode(cleanB64);
  if (!bytes || bytes.length === 0) {
    throw new Error('Uploaded file is empty or corrupted.');
  }
  if (bytes.length > MAX_UPLOAD_BYTES) {
    throw new Error('File exceeds maximum allowed size of 5 MB.');
  }
  var parentId = getProp_(rootPropKey);
  if (!parentId) {
    var props = PropertiesService.getScriptProperties();
    var rootFolder = ensureFolder_(props, PROP_KEYS.ROOT_FOLDER_ID, 'FLEDX', null);
    var folderNameMap = {};
    folderNameMap[PROP_KEYS.RIDER_PROFILE_FOLDER_ID] = 'Rider_Profile_Photos';
    folderNameMap[PROP_KEYS.DOCS_FOLDER_ID] = 'Other_Documents';
    folderNameMap[PROP_KEYS.MULKIYA_FOLDER_ID] = 'Bike_Mulkiya';
    var subName = folderNameMap[rootPropKey];
    var ensured = subName ? ensureFolder_(props, rootPropKey, subName, rootFolder) : rootFolder;
    parentId = ensured.getId();
  }
  var parentFolder = DriveApp.getFolderById(parentId);
  var targetFolder = parentFolder;
  if (subfolderName) {
    var it = parentFolder.getFoldersByName(subfolderName);
    targetFolder = it.hasNext() ? it.next() : parentFolder.createFolder(subfolderName);
    targetFolder.setSharing(DriveApp.Access.PRIVATE, DriveApp.Permission.NONE);
  }
  var blob = Utilities.newBlob(bytes, mimeType, fileName);
  var file = targetFolder.createFile(blob);
  file.setSharing(DriveApp.Access.PRIVATE, DriveApp.Permission.NONE);
  // Verify file persisted before returning Drive reference
  var verified = DriveApp.getFileById(file.getId());
  if (!verified || verified.isTrashed()) {
    throw new Error('Drive file verification failed.');
  }
  return verified.getId();
}

function savePrivateDriveFileWithMeta_(rootPropKey, subfolderName, fileName, mimeType, base64Data, meta) {
  var driveFileId = savePrivateDriveFile_(rootPropKey, subfolderName, fileName, mimeType, base64Data);
  var file = DriveApp.getFileById(driveFileId);
  var viewLink = file.getUrl();
  var downloadLink = 'https://drive.google.com/uc?export=download&id=' + encodeURIComponent(driveFileId);
  var m = meta || {};
  var ts = nowDubai_();
  appendRowObj_(FLEDX_SHEETS.DRIVE_FILES, {
    File_ID: driveFileId,
    File_Name: file.getName(),
    Drive_File_ID: driveFileId,
    Drive_View_Link: viewLink,
    Drive_Download_Link: downloadLink,
    File_Type: m.fileType || 'OTHER_DOCUMENT',
    Related_Record_ID: m.relatedRecordId || '',
    Related_Rider_ID: m.relatedRiderId || '',
    Related_Bike_ID: m.relatedBikeId || '',
    Uploaded_By: m.uploadedBy || 'SYSTEM',
    Uploaded_At: ts,
    Document_Status: m.documentStatus || 'ACTIVE',
    FILE_NAME: file.getName(),
    FILE_TYPE: m.fileType || mimeType || 'OTHER_DOCUMENT',
    DRIVE_FILE_ID: driveFileId,
    FILE_URL: m.appFileUrl || viewLink,
    UPLOAD_DATE: ts,
    BIKE_NUMBER: m.bikeNumber || m.relatedBikeId || '',
    RIDER_ID: m.relatedRiderId || '',
    OIL_CHANGE_RECORD_ID: m.oilChangeRecordId || '',
    Upload_Status: 'SYNCED',
    Upload_Error: ''
  });
  return {
    fileId: driveFileId,
    fileName: file.getName(),
    driveViewLink: viewLink,
    driveDownloadLink: downloadLink
  };
}

function computeMulkiyaInfo_(expiryRaw, fileId) {
  var hasFile = Boolean(String(fileId || '').trim());
  var raw = String(expiryRaw || '').trim();
  var normalized = '';
  if (/^\d{4}-\d{2}-\d{2}/.test(raw)) {
    normalized = raw.slice(0, 10);
  } else if (expiryRaw instanceof Date) {
    normalized = Utilities.formatDate(expiryRaw, 'Asia/Dubai', 'yyyy-MM-dd');
  }
  if (!hasFile || !normalized) {
    return {
      Mulkiya_Expiry_Date: normalized,
      Mulkiya_Status: 'NOT_UPLOADED',
      Days_To_Expiry: null,
      Indicator_Color: 'GREY'
    };
  }
  var todayStr = todayDubai_();
  var tParts = todayStr.split('-');
  var eParts = normalized.split('-');
  var tMs = Date.UTC(Number(tParts[0]), Number(tParts[1]) - 1, Number(tParts[2]));
  var eMs = Date.UTC(Number(eParts[0]), Number(eParts[1]) - 1, Number(eParts[2]));
  var days = Math.round((eMs - tMs) / 86400000);
  var status = 'VALID';
  var color = 'GREEN';
  if (days < 0) {
    status = 'EXPIRED';
    color = 'RED';
  } else if (days <= 7) {
    status = 'URGENT';
    color = 'ORANGE';
  } else if (days <= 30) {
    status = 'EXPIRING_SOON';
    color = 'YELLOW';
  }
  return {
    Mulkiya_Expiry_Date: normalized,
    Mulkiya_Status: status,
    Days_To_Expiry: days,
    Indicator_Color: color
  };
}

function checkMulkiyaExpiryDaily_() {
  var bikes = getAllRows_(FLEDX_SHEETS.BIKES);
  var activeAssignments = getAllRows_(FLEDX_SHEETS.LIVE_ASSIGNED_BIKES).filter(function (a) {
    return String(a.AssignmentStatus) === 'ACTIVE';
  });
  var existingNotifs = getAllRows_(FLEDX_SHEETS.NOTIFICATIONS);
  var todayStr = todayDubai_();
  var created = 0;

  var alreadySentToday = function (recipient, msgPrefix) {
    for (var i = 0; i < existingNotifs.length; i++) {
      var n = existingNotifs[i];
      if (
        String(n.RiderID || '').toUpperCase() === String(recipient).toUpperCase() &&
        String(n.CreatedAt || '').slice(0, 10) === todayStr &&
        String(n.Message || '').indexOf(msgPrefix) !== -1
      ) {
        return true;
      }
    }
    return false;
  };

  for (var bIdx = 0; bIdx < bikes.length; bIdx++) {
    var bike = bikes[bIdx];
    var info = computeMulkiyaInfo_(bike.MulkiyaExpiry || bike.Mulkiya_Expiry_Date, bike.MulkiyaFileID || bike.Mulkiya_Drive_File_ID);
    updateRowObj_(FLEDX_SHEETS.BIKES, bike._rowIndex, {
      Mulkiya_Expiry_Date: info.Mulkiya_Expiry_Date,
      Mulkiya_Status: info.Mulkiya_Status,
      Days_To_Expiry: info.Days_To_Expiry === null ? '' : info.Days_To_Expiry,
      Mulkiya_Drive_File_ID: bike.MulkiyaFileID || '',
      Mulkiya_View_Link: bike.MulkiyaViewLink || bike.Mulkiya_View_Link || '',
      Last_Updated_At: nowDubai_()
    });

    if (info.Days_To_Expiry === null) continue;
    var days = info.Days_To_Expiry;
    var shouldNotify = days === 30 || days === 15 || days === 7 || days === 3 || days === 1 || days === 0 || days < 0;
    if (!shouldNotify) continue;

    var keyTag = '[' + bike.BikeID + ' · ' + todayStr + ']';
    var title = days < 0 ? 'Mulkiya EXPIRED' : days <= 7 ? 'Mulkiya URGENT Expiry Alert' : 'Mulkiya Expiring Soon';
    var body =
      days < 0
        ? 'Bike ' + bike.RegistrationNumber + ' (' + bike.BikeID + ') Mulkiya expired ' + Math.abs(days) + ' day(s) ago (' + info.Mulkiya_Expiry_Date + '). ' + keyTag
        : 'Bike ' + bike.RegistrationNumber + ' (' + bike.BikeID + ') Mulkiya expires in ' + days + ' day(s) on ' + info.Mulkiya_Expiry_Date + '. ' + keyTag;

    if (!alreadySentToday('ADMIN', keyTag)) {
      createNotification_('ADMIN', title, body, 'MULKIYA_' + info.Mulkiya_Status);
      created++;
    }
    for (var aIdx = 0; aIdx < activeAssignments.length; aIdx++) {
      if (String(activeAssignments[aIdx].BikeID) === String(bike.BikeID)) {
        var rid = String(activeAssignments[aIdx].RiderID);
        if (!alreadySentToday(rid, keyTag)) {
          createNotification_(rid, title, body, 'MULKIYA_' + info.Mulkiya_Status);
          created++;
        }
      }
    }
  }
  return { checkedBikes: bikes.length, notificationsCreated: created };
}

function verifyAppsScriptAdmin_(payload) {
  var email = String((payload && payload.AdminEmail) || '').trim().toLowerCase();
  var password = String((payload && payload.Password) || '').trim();
  if (!email || !password) {
    throw new Error('AdminEmail and Password are required.');
  }
  var admin = findRowObj_(FLEDX_SHEETS.ADMIN_USERS, 'AdminEmail', email);
  if (!admin || String(admin.IsActive).toUpperCase() !== 'TRUE' || !verifySecret_(password, admin.PasswordHash)) {
    throw new Error('Invalid Apps Script Admin email or password.');
  }
  if (['SUPER_ADMIN', 'ADMIN'].indexOf(String(admin.Role || '').toUpperCase()) === -1) {
    throw new Error('Insufficient role permissions for private Drive access.');
  }
  return admin;
}

function handleUploadFileToDrive_(payload) {
  verifyAppsScriptAdmin_(payload);
  var subfolderName = String(payload.subfolderName || 'Other_Documents').trim() || 'Other_Documents';
  var fileName = String(payload.fileName || 'fledx_upload.bin').trim();
  var mimeType = String(payload.mimeType || 'application/octet-stream').trim();
  var base64Data = String(payload.base64Data || '').trim();
  if (!base64Data) {
    return jsonErr_('base64Data is required for private Google Drive upload.');
  }
  var driveFileId = savePrivateDriveFile_(PROP_KEYS.ROOT_FOLDER_ID, subfolderName, fileName, mimeType, base64Data);
  var file = DriveApp.getFileById(driveFileId);
  return jsonOk_('File stored privately in Google Drive.', {
    driveFileId: driveFileId,
    fileName: file.getName(),
    mimeType: file.getMimeType() || mimeType,
    webViewLink: file.getUrl()
  });
}

function handleVerifyDriveFile_(payload) {
  verifyAppsScriptAdmin_(payload);
  var driveFileId = String(payload.driveFileId || '').trim();
  if (!driveFileId) {
    return jsonErr_('driveFileId is required.');
  }
  try {
    var file = DriveApp.getFileById(driveFileId);
    if (!file || file.isTrashed()) {
      return jsonErr_('Google Drive file is missing or trashed.');
    }
    return jsonOk_('Google Drive file verified.', {
      driveFileId: file.getId(),
      fileName: file.getName(),
      mimeType: file.getMimeType() || 'application/octet-stream'
    });
  } catch (err) {
    return jsonErr_(err && err.message ? err.message : 'Unable to verify Google Drive file access.');
  }
}

function handleGetDriveFile_(payload) {
  verifyAppsScriptAdmin_(payload);
  var driveFileId = String(payload.driveFileId || '').trim();
  if (!driveFileId) {
    return jsonErr_('driveFileId is required.');
  }
  try {
    var file = DriveApp.getFileById(driveFileId);
    if (!file || file.isTrashed()) {
      return jsonErr_('Google Drive file is missing or trashed.');
    }
    var blob = file.getBlob();
    return jsonOk_('Google Drive file retrieved.', {
      driveFileId: file.getId(),
      fileName: file.getName(),
      mimeType: blob.getContentType() || file.getMimeType() || 'application/octet-stream',
      base64: Utilities.base64Encode(blob.getBytes())
    });
  } catch (err) {
    return jsonErr_(err && err.message ? err.message : 'Unable to download private Google Drive file.');
  }
}




/****************************************
 * MODULE: SyncAudit.gs
 ****************************************/

/**
 * FLEDX DELIVERY SERVICE — Google Apps Script Sync Audit & Conflict Logging
 */

function appendSyncAuditGas_(entityType, recordId, action, sourceSystem, actor, status, details) {
  try {
    ensureSheetWithHeaders_(FLEDX_SHEETS.SYNC_AUDIT);
    appendRowObj_(FLEDX_SHEETS.SYNC_AUDIT, {
      Audit_ID: generateId_('SAUD'),
      Entity_Type: String(entityType || ''),
      Record_ID: String(recordId || ''),
      Action: String(action || ''),
      Source_System: String(sourceSystem || 'APPS_SCRIPT'),
      Actor: String(actor || 'SYSTEM'),
      Status: String(status || 'OK'),
      Details: String(details || ''),
      Timestamp: nowDubai_()
    });
  } catch (e) {}
}

function appendSyncConflictGas_(entityType, sheetTab, recordId, fieldNames, cloudUpdatedAt, sheetUpdatedAt) {
  try {
    ensureSheetWithHeaders_(FLEDX_SHEETS.SYNC_CONFLICTS);
    appendRowObj_(FLEDX_SHEETS.SYNC_CONFLICTS, {
      Conflict_ID: generateId_('CONF'),
      Entity_Type: String(entityType || ''),
      Sheet_Tab: String(sheetTab || entityType || ''),
      Record_ID: String(recordId || ''),
      Field_Names: Array.isArray(fieldNames) ? fieldNames.join(', ') : String(fieldNames || ''),
      Cloud_Updated_At: String(cloudUpdatedAt || ''),
      Sheet_Updated_At: String(sheetUpdatedAt || ''),
      Status: 'PENDING',
      Resolution: '',
      Resolved_By: '',
      Resolved_At: '',
      Created_At: nowDubai_()
    });
  } catch (e) {}
}


/****************************************
 * MODULE: SyncQueue.gs
 ****************************************/

/**
 * FLEDX DELIVERY SERVICE — Google Apps Script Idempotent Sync Queue Helpers
 */

function getProcessedIdempotencySet_() {
  var props = PropertiesService.getScriptProperties();
  var raw = props.getProperty(PROP_KEYS.PROCESSED_KEYS_CACHE);
  var list = [];
  if (raw) {
    try {
      var parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) list = parsed;
    } catch (e) {}
  }
  var set = {};
  for (var i = 0; i < list.length; i++) {
    if (list[i]) set[String(list[i])] = true;
  }
  return { set: set, list: list };
}

function recordProcessedIdempotencyKey_(key) {
  var k = String(key || '').trim();
  if (!k) return;
  var state = getProcessedIdempotencySet_();
  if (state.set[k]) return;
  state.list.push(k);
  if (state.list.length > 500) {
    state.list = state.list.slice(state.list.length - 500);
  }
  try {
    PropertiesService.getScriptProperties().setProperty(PROP_KEYS.PROCESSED_KEYS_CACHE, JSON.stringify(state.list));
  } catch (e) {}
}

function enqueueSheetSyncEvent_(entityType, sheetTab, recordId, operation, version, actor, idempotencyKey, status, details) {
  try {
    ensureSheetWithHeaders_(FLEDX_SHEETS.SYNC_QUEUE);
    var nowStr = nowDubai_();
    var evId = generateId_('SEQ');
    var iKey = String(idempotencyKey || (sheetTab + ':' + recordId + ':' + operation + ':v' + (version || 1)));
    appendRowObj_(FLEDX_SHEETS.SYNC_QUEUE, {
      Event_ID: evId,
      Entity_Type: String(entityType || sheetTab),
      Sheet_Tab: String(sheetTab || entityType),
      Record_ID: String(recordId || ''),
      Operation: String(operation || 'UPDATE'),
      Version: Number(version || 1),
      Idempotency_Key: iKey,
      Source_System: 'GOOGLE_SHEET',
      Created_By: String(actor || 'GOOGLE_SHEET_USER'),
      Created_At: nowStr,
      Updated_At: nowStr,
      Status: String(status || 'PENDING'),
      Retry_Count: 0,
      Next_Retry_At: '',
      Last_Error: details ? String(details) : '',
      Synced_At: status === 'SYNCED' ? nowStr : ''
    });
    return evId;
  } catch (e) {
    return '';
  }
}


/****************************************
 * MODULE: SyncDeletion.gs
 ****************************************/

/**
 * FLEDX DELIVERY SERVICE — Google Apps Script Deletion Policy & Tombstone Tracking
 */

function checkProtectedFinancialDeletionGas_(sheetTab, rowObj) {
  if (!rowObj) return { allowed: true };
  var tab = String(sheetTab || '').trim();

  if (tab === FLEDX_SHEETS.RIDERS) {
    var rId = String(rowObj.RiderID || '').trim().toUpperCase();
    var active = getAllRows_(FLEDX_SHEETS.LIVE_ASSIGNED_BIKES).filter(function (a) {
      return String(a.AssignmentStatus || '').toUpperCase() === 'ACTIVE' && String(a.RiderID || '').trim().toUpperCase() === rId;
    });
    if (active.length > 0) {
      return { allowed: false, reason: 'Rider ' + rId + ' has an active bike assignment. Complete Receiving first.' };
    }
  }

  if (tab === FLEDX_SHEETS.BIKES) {
    var bId = String(rowObj.BikeID || '').trim().toUpperCase();
    var activeB = getAllRows_(FLEDX_SHEETS.LIVE_ASSIGNED_BIKES).filter(function (a) {
      return String(a.AssignmentStatus || '').toUpperCase() === 'ACTIVE' && String(a.BikeID || '').trim().toUpperCase() === bId;
    });
    if (activeB.length > 0 || String(rowObj.BikeStatus || '').toUpperCase() === 'ASSIGNED') {
      return { allowed: false, reason: 'Bike ' + bId + ' is currently assigned to a rider. Complete Receiving first.' };
    }
  }

  if (tab === FLEDX_SHEETS.FINE_PAYMENTS) {
    var pv = String(rowObj.Verification_Status || '').trim().toUpperCase();
    if (pv === 'APPROVED' || pv === 'VERIFIED') {
      return { allowed: false, reason: 'Verified financial payment proof is protected from deletion.' };
    }
  }

  if (tab === FLEDX_SHEETS.FINE_INVOICES) {
    var fp = String(rowObj.FLEDX_Payment_Status || '').trim().toUpperCase();
    if (fp === 'PAID' || fp === 'VERIFIED') {
      return { allowed: false, reason: 'Verified paid fine invoice is protected from deletion.' };
    }
  }

  if (tab === FLEDX_SHEETS.FINE_RECORDS) {
    var fPay = String(rowObj.FLEDX_Payment_Status || '').trim().toUpperCase();
    var fVer = String(rowObj.Payment_Verification_Status || '').trim().toUpperCase();
    if (fPay === 'PAID' || fVer === 'APPROVED') {
      return { allowed: false, reason: 'Paid or verified fine record is protected from deletion.' };
    }
  }

  if (tab === FLEDX_SHEETS.OIL_CHANGE_INVOICES) {
    var invSt = String(rowObj.Invoice_Status || '').trim().toUpperCase();
    if (invSt === 'APPROVED' || invSt === 'VERIFIED') {
      return { allowed: false, reason: 'Approved oil change invoice is protected from deletion.' };
    }
  }

  if (tab === FLEDX_SHEETS.PENALTY_RECORDS) {
    var penPay = String(rowObj.PaymentStatus || '').trim().toUpperCase();
    if (penPay === 'PAID' || penPay === 'PARTIALLY_PAID') {
      return { allowed: false, reason: 'Penalty with recorded payment is protected from deletion.' };
    }
  }

  if (tab === FLEDX_SHEETS.ADMIN_USERS) {
    var role = String(rowObj.Role || '').trim().toUpperCase();
    var targetId = String(rowObj.AdminID || '').trim().toUpperCase();
    if (role === 'SUPER_ADMIN') {
      var remainingSuperAdmins = getAllRows_(FLEDX_SHEETS.ADMIN_USERS).filter(function (a) {
        return String(a.Role || '').trim().toUpperCase() === 'SUPER_ADMIN' &&
          String(a.IsActive || 'TRUE').trim().toUpperCase() === 'TRUE' &&
          String(a.Is_Deleted || '').trim().toUpperCase() !== 'TRUE' &&
          String(a.AdminID || '').trim().toUpperCase() !== targetId;
      });
      if (remainingSuperAdmins.length === 0) {
        return { allowed: false, reason: 'Cannot delete the last active SUPER_ADMIN account.' };
      }
    }
  }

  return { allowed: true };
}

function getActiveTombstoneMapGas_() {
  var byKey = {};
  try {
    ensureSheetWithHeaders_(FLEDX_SHEETS.SYNC_DELETIONS);
    var rows = getAllRows_(FLEDX_SHEETS.SYNC_DELETIONS);
    for (var i = 0; i < rows.length; i++) {
      var r = rows[i];
      if (String(r.Restored_At || '').trim() !== '') continue;
      var tab = String(r.Sheet_Tab || r.Module_Name || '').trim();
      var recId = String(r.Record_ID || '').trim().toUpperCase();
      if (!tab || !recId) continue;
      var key = tab + '::' + recId;
      var existing = byKey[key];
      if (!existing || String(r.Deleted_At || '') >= String(existing.Deleted_At || '')) {
        byKey[key] = r;
      }
    }
  } catch (e) {}
  return byKey;
}

function isRecordTombstonedGas_(sheetTab, recordId, tombstoneMap, modeFilter) {
  var tab = String(sheetTab || '').trim();
  var recId = String(recordId || '').trim().toUpperCase();
  if (!tab || !recId) return null;
  var map = tombstoneMap || getActiveTombstoneMapGas_();
  var entry = map[tab + '::' + recId] || null;
  if (!entry) return null;
  if (modeFilter && String(entry.Deletion_Mode || '').trim().toUpperCase() !== String(modeFilter).toUpperCase()) {
    return null;
  }
  return entry;
}

function recordSheetDeletionTombstoneGas_(sheetTab, recordId, deletedBy, deletionMode, reason, sourceSystem) {
  try {
    ensureSheetWithHeaders_(FLEDX_SHEETS.SYNC_DELETIONS);
    var tab = String(sheetTab || '').trim();
    var recId = String(recordId || '').trim();
    if (!tab || !recId) return null;
    var upperId = recId.toUpperCase();
    var nowStr = nowDubai_();
    var mode = String(deletionMode || 'SOFT_DELETE').trim().toUpperCase();
    var src = String(sourceSystem || 'APPS_SCRIPT').trim().toUpperCase();
    var rows = getAllRows_(FLEDX_SHEETS.SYNC_DELETIONS);
    for (var i = rows.length - 1; i >= 0; i--) {
      var r = rows[i];
      if (
        String(r.Sheet_Tab || '').trim() === tab &&
        String(r.Record_ID || '').trim().toUpperCase() === upperId &&
        String(r.Restored_At || '').trim() === ''
      ) {
        var nextMode = (String(r.Deletion_Mode || '').toUpperCase() === 'HARD_DELETE' || mode === 'HARD_DELETE')
          ? 'HARD_DELETE'
          : mode;
        updateRowObj_(FLEDX_SHEETS.SYNC_DELETIONS, r._rowIndex, {
          Deleted_By: String(deletedBy || 'SYSTEM'),
          Source_System: src,
          Deletion_Mode: nextMode,
          Reason: String(reason || r.Reason || 'Deleted in Google Sheets'),
          Deleted_At: nowStr,
          Propagated_To_Sheets: 'TRUE',
          Propagated_At: nowStr
        });
        return nextMode;
      }
    }
    appendRowObj_(FLEDX_SHEETS.SYNC_DELETIONS, {
      Deletion_ID: generateId_('SDEL'),
      Module_Name: tab,
      Sheet_Tab: tab,
      Record_ID: recId,
      Deleted_By: String(deletedBy || 'SYSTEM'),
      Source_System: src,
      Deletion_Mode: mode,
      Reason: String(reason || 'Deleted in Google Sheets'),
      Deleted_At: nowStr,
      Restored_At: '',
      Restored_By: '',
      Propagated_To_Sheets: 'TRUE',
      Propagated_At: nowStr
    });
    return mode;
  } catch (e) {
    return null;
  }
}

function markTombstoneRestoredGas_(sheetTab, recordId, restoredBy) {
  try {
    ensureSheetWithHeaders_(FLEDX_SHEETS.SYNC_DELETIONS);
    var tab = String(sheetTab || '').trim();
    var upperId = String(recordId || '').trim().toUpperCase();
    var nowStr = nowDubai_();
    var rows = getAllRows_(FLEDX_SHEETS.SYNC_DELETIONS);
    for (var i = 0; i < rows.length; i++) {
      var r = rows[i];
      if (
        String(r.Sheet_Tab || '').trim() === tab &&
        String(r.Record_ID || '').trim().toUpperCase() === upperId &&
        String(r.Restored_At || '').trim() === ''
      ) {
        updateRowObj_(FLEDX_SHEETS.SYNC_DELETIONS, r._rowIndex, {
          Restored_At: nowStr,
          Restored_By: String(restoredBy || 'ADMIN')
        });
      }
    }
  } catch (e) {}
}

/**
 * Deletes every row matching the unique record ID strictly bottom-up (never using stale row numbers),
 * flushes Google Sheets, and re-scans to verify the record no longer exists.
 */
function deleteRowsByRecordIdVerifiedGas_(sheet, idCol, recordId) {
  if (!sheet || !idCol || !recordId) return { deletedRows: 0, verifiedGone: false };
  var targetUpper = String(recordId || '').trim().toUpperCase();
  var lastRow = sheet.getLastRow();
  if (lastRow <= 1) return { deletedRows: 0, verifiedGone: true };
  var values = sheet.getDataRange().getValues();
  var headers = values[0].map(function (h) { return String(h || '').trim(); });
  var idIdx = headers.indexOf(idCol);
  if (idIdx === -1) return { deletedRows: 0, verifiedGone: false };

  var deletedRows = 0;
  for (var r = values.length - 1; r >= 1; r--) {
    var cellVal = String((values[r] && values[r][idIdx]) || '').trim().toUpperCase();
    if (cellVal === targetUpper) {
      sheet.deleteRow(r + 1);
      deletedRows++;
    }
  }
  if (deletedRows > 0) {
    SpreadsheetApp.flush();
  }
  // Verify deletion by re-reading Google Sheets
  var checkLastRow = sheet.getLastRow();
  if (checkLastRow <= 1) return { deletedRows: deletedRows, verifiedGone: true };
  var checkValues = sheet.getDataRange().getValues();
  var stillExists = false;
  for (var c = 1; c < checkValues.length; c++) {
    var checkVal = String((checkValues[c] && checkValues[c][idIdx]) || '').trim().toUpperCase();
    if (checkVal === targetUpper) {
      stillExists = true;
      break;
    }
  }
  return { deletedRows: deletedRows, verifiedGone: !stillExists };
}


/****************************************
 * MODULE: SyncReconciliation.gs
 ****************************************/

/**
 * FLEDX DELIVERY SERVICE — Google Apps Script Sheet Reconciliation Helper
 */

function handleRunDataReconciliationGas_(payload) {
  var email = String((payload && payload.AdminEmail) || '').trim().toLowerCase();
  var password = String((payload && payload.Password) || '').trim();
  if (email && password) {
    var admin = findRowObj_(FLEDX_SHEETS.ADMIN_USERS, 'AdminEmail', email);
    if (!admin || String(admin.IsActive).toUpperCase() !== 'TRUE' || !verifySecret_(password, admin.PasswordHash)) {
      return jsonErr_('Invalid Apps Script Admin email or password.');
    }
  } else {
    requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  }

  return withLock_(function () {
    var allTabs = Object.keys(FLEDX_HEADERS);
    var ensuredTabs = 0;
    var rowCounts = {};
    for (var i = 0; i < allTabs.length; i++) {
      var tabName = allTabs[i];
      var sheet = ensureSheetWithHeaders_(tabName);
      ensuredTabs++;
      rowCounts[tabName] = Math.max(0, sheet.getLastRow() - 1);
    }
    appendSyncAuditGas_('SYSTEM', 'ALL', 'RECONCILIATION_GAS', 'GOOGLE_SHEET', email || 'ADMIN', 'OK', 'Verified ' + ensuredTabs + ' tabs and headers.');
    return jsonOk_('Apps Script reconciliation completed.', {
      ensuredTabs: ensuredTabs,
      rowCounts: rowCounts,
      timestamp: nowDubai_()
    });
  });
}


/****************************************
 * MODULE: Sync.gs
 ****************************************/

/**
 * FLEDX DELIVERY SERVICE — Keyed Incremental Bidirectional Sync & Snapshot Sync
 */

var SYNC_TAB_ID_COL_ = {
  Riders: 'RiderID',
  Bikes: 'BikeID',
  Handover: 'HandoverID',
  Receiving: 'ReceivingID',
  Live_Assigned_Bikes: 'AssignmentID',
  Bike_Inspections: 'InspectionID',
  Maintenance_History: 'MaintenanceID',
  Penalty_Records: 'PenaltyID',
  Documents: 'DocumentID',
  Drive_Files: 'File_ID',
  Oil_Change: 'Request_ID',
  Oil_Change_Parts: 'Part_ID',
  Oil_Change_Part_Usage: 'Usage_ID',
  Parts_Price_History: 'History_ID',
  Rider_Part_Requests: 'Part_Req_ID',
  Repair_Requests: 'Repair_Req_ID',
  Other_Part_Requests: 'Other_Part_Req_ID',
  Oil_Change_Invoices: 'Invoice_ID',
  Oil_Baseline_KM: 'BaselineID',
  Requests: 'RequestID',
  Notifications: 'NotificationID',
  Chat_Messages: 'MessageID',
  Emergency_Alerts: 'AlertID',
  Team_Contacts: 'ContactID',
  Mechanics: 'MechanicID',
  Mechanic_Assignments: 'Assignment_ID',
  Mechanic_Attendance: 'AttendanceID',
  Mechanic_Jobs: 'JobID',
  Mechanic_Overtime: 'OvertimeID',
  Projects: 'ProjectID',
  Bike_Brands: 'BrandID',
  Bike_Owners: 'OwnerID',
  Work_Locations: 'LocationID',
  Settings: 'SettingKey',
  Admin_Users: 'AdminID',
  Admin_Sessions: 'Session_ID',
  Admin_Login_History: 'History_ID',
  Activity_Logs: 'LogID',
  Bulk_Import_History: 'ImportID',
  Bulk_Export_History: 'ExportID',
  Report_History: 'ReportID',
  Fine_Records: 'Fine_ID',
  Fine_Invoices: 'Invoice_ID',
  Fine_Import_History: 'Import_ID',
  Fine_Unmatched: 'Unmatched_ID',
  Fine_Payments: 'Payment_ID',
  Fine_BlackPoints: 'BP_ID',
  Fine_Transfer_History: 'Transfer_ID',
  Fine_Audit_Log: 'Audit_ID',
  Rider_Account_Audit: 'Audit_ID',
  Password_Reset_Requests: 'Reset_ID',
  Rider_Sessions: 'Session_ID',
  Bike_History: 'History_ID',
  Bike_Damage: 'Damage_ID',
  Repair_History: 'Repair_History_ID',
  Parking_Transfers: 'Transfer_ID',
  Fine_Disputes: 'Dispute_ID',
  Device_Tokens: 'Token_ID'
};

function authenticateSyncPayload_(payload) {
  var email = String((payload && payload.AdminEmail) || '').trim().toLowerCase();
  var password = String((payload && payload.Password) || '').trim();
  if (email && password) {
    var admin = findRowObj_(FLEDX_SHEETS.ADMIN_USERS, 'AdminEmail', email);
    if (!admin || String(admin.IsActive).toUpperCase() !== 'TRUE' || !verifySecret_(password, admin.PasswordHash)) {
      throw new Error('Invalid Apps Script Admin email or password.');
    }
    if (['SUPER_ADMIN', 'ADMIN'].indexOf(String(admin.Role || '').toUpperCase()) === -1) {
      throw new Error('Insufficient role permissions for sync.');
    }
    return admin;
  }
  return requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']).admin;
}

function handleSyncIncrementalEvents_(payload) {
  if (!getProp_(PROP_KEYS.SPREADSHEET_ID)) {
    setupFledxSystem();
  }
  var admin = authenticateSyncPayload_(payload);
  var events = Array.isArray(payload && payload.events) ? payload.events : [];
  if (events.length === 0) {
    return jsonOk_('No incremental sync events to apply.', { appliedCount: 0, skippedDuplicates: 0 });
  }

  return withLock_(function () {
    var ss = getSpreadsheet_();
    var processedSet = getProcessedIdempotencySet_().set;
    var appliedCount = 0;
    var skippedDuplicates = 0;
    var blockedDeletions = [];

    for (var i = 0; i < events.length; i++) {
      var ev = events[i] || {};
      var iKey = String(ev.Idempotency_Key || ev.Event_ID || '').trim();
      if (iKey && processedSet[iKey]) {
        skippedDuplicates++;
        continue;
      }

      var tab = String(ev.Sheet_Tab || ev.Entity_Type || '').trim();
      var recordId = String(ev.Record_ID || '').trim();
      var op = String(ev.Operation || 'UPDATE').trim().toUpperCase();
      var idCol = SYNC_TAB_ID_COL_[tab];
      if (!tab || !idCol || !recordId) continue;

      var sheet = ensureSheetWithHeaders_(tab);
      var rowObj = null;
      if (ev.Payload_JSON) {
        try {
          rowObj = typeof ev.Payload_JSON === 'string' ? JSON.parse(ev.Payload_JSON) : ev.Payload_JSON;
        } catch (e) {
          rowObj = null;
        }
      }

      // Mask sensitive credential hashes except non-scrypt Admin_Users hashes
      if (rowObj && tab !== FLEDX_SHEETS.ADMIN_USERS) {
        if (rowObj.PINHash !== undefined) rowObj.PINHash = '[HASHED_SERVER_SIDE]';
        if (rowObj.PasswordHash !== undefined) rowObj.PasswordHash = '[HASHED_SERVER_SIDE]';
      } else if (rowObj && tab === FLEDX_SHEETS.ADMIN_USERS) {
        if (String(rowObj.PasswordHash || '').indexOf('scrypt$') === 0) rowObj.PasswordHash = '[HASHED_SERVER_SIDE]';
        if (String(rowObj.PINHash || '').indexOf('scrypt$') === 0) rowObj.PINHash = '[HASHED_SERVER_SIDE]';
      }

      var existing = findRowObj_(tab, idCol, recordId);
      var tombstoneMap = getActiveTombstoneMapGas_();

      if (op === 'HARD_DELETE') {
        if (existing) {
          var guard = checkProtectedFinancialDeletionGas_(tab, existing);
          if (!guard.allowed) {
            blockedDeletions.push({ tab: tab, recordId: recordId, reason: guard.reason });
            appendSyncAuditGas_(tab, recordId, 'HARD_DELETE_BLOCKED', 'CLOUD_DB', admin.AdminEmail, 'BLOCKED', guard.reason);
            continue;
          }
          var delRes = deleteRowsByRecordIdVerifiedGas_(sheet, idCol, recordId);
          if (!delRes.verifiedGone) {
            blockedDeletions.push({ tab: tab, recordId: recordId, reason: 'Deletion verification failed in Google Sheets.' });
            continue;
          }
        }
        recordSheetDeletionTombstoneGas_(tab, recordId, admin.AdminEmail, 'HARD_DELETE', (ev && ev.Reason) || 'Incremental HARD_DELETE from Cloud DB', 'CLOUD_DB');
        if (tab === FLEDX_SHEETS.FINE_RECORDS) {
          var unmRows = getAllRows_(FLEDX_SHEETS.FINE_UNMATCHED);
          var unmSheet = ss.getSheetByName(FLEDX_SHEETS.FINE_UNMATCHED);
          if (unmSheet) {
            for (var ui = 0; ui < unmRows.length; ui++) {
              if (String(unmRows[ui].Fine_ID || '').trim().toUpperCase() === recordId.toUpperCase()) {
                deleteRowsByRecordIdVerifiedGas_(unmSheet, 'Unmatched_ID', String(unmRows[ui].Unmatched_ID || ''));
              }
            }
          }
        }
        appliedCount++;
        if (iKey) {
          processedSet[iKey] = true;
          recordProcessedIdempotencyKey_(iKey);
        }
        continue;
      }

      if (op === 'RESTORE') {
        markTombstoneRestoredGas_(tab, recordId, admin.AdminEmail);
      } else if (isRecordTombstonedGas_(tab, recordId, tombstoneMap, 'HARD_DELETE') && String(ev.Allow_Recreate || '').toUpperCase() !== 'TRUE') {
        // Never resurrect a permanently deleted record from a stale CREATE/UPDATE event
        if (iKey) {
          processedSet[iKey] = true;
          recordProcessedIdempotencyKey_(iKey);
        }
        continue;
      }

      if (!rowObj) rowObj = {};
      if (!rowObj[idCol]) rowObj[idCol] = recordId;

      if (existing) {
        updateRowObj_(tab, existing._rowIndex, rowObj);
      } else {
        appendRowObj_(tab, rowObj);
      }

      appliedCount++;
      if (iKey) {
        processedSet[iKey] = true;
        recordProcessedIdempotencyKey_(iKey);
      }
    }

    SpreadsheetApp.flush();
    if (appliedCount > 0 && typeof getOrBumpSyncVersion_ === 'function') {
      getOrBumpSyncVersion_('sync', 'INCREMENTAL_BATCH', String(appliedCount), admin.AdminEmail);
    }

    appendSyncAuditGas_(
      'INCREMENTAL_BATCH',
      String(events.length),
      'SYNC_INCREMENTAL',
      'CLOUD_DB',
      admin.AdminEmail,
      'OK',
      'Applied ' + appliedCount + ', skipped duplicates ' + skippedDuplicates
    );

    return jsonOk_('Applied ' + appliedCount + ' incremental sync event(s).', {
      spreadsheetUrl: ss.getUrl(),
      appliedCount: appliedCount,
      skippedDuplicates: skippedDuplicates,
      blockedDeletions: blockedDeletions
    });
  });
}

function handleSyncFromServer_(payload) {
  var email = String(payload.AdminEmail || '').trim().toLowerCase();
  var password = String(payload.Password || '').trim();
  if (!getProp_(PROP_KEYS.SPREADSHEET_ID)) {
    setupFledxSystem();
  }
  var admin = findRowObj_(FLEDX_SHEETS.ADMIN_USERS, 'AdminEmail', email);
  if (!admin || String(admin.IsActive).toUpperCase() !== 'TRUE' || !verifySecret_(password, admin.PasswordHash)) {
    return jsonErr_('Invalid Apps Script Admin email or password.');
  }
  if (['SUPER_ADMIN', 'ADMIN'].indexOf(admin.Role) === -1) {
    return jsonErr_('Insufficient role permissions for sync.');
  }

  var snapshot = payload.snapshot;
  if (!snapshot || typeof snapshot !== 'object') {
    return jsonErr_('Missing snapshot payload.');
  }

  return withLock_(function () {
    var ss = getSpreadsheet_();
    // Build UNION of existing Sheet Sync_Deletions + incoming snapshot Sync_Deletions
    // so tombstones are NEVER lost or overwritten by an older snapshot!
    var mergedTombstoneMap = getActiveTombstoneMapGas_();
    var incomingDelRows = Array.isArray(snapshot[FLEDX_SHEETS.SYNC_DELETIONS]) ? snapshot[FLEDX_SHEETS.SYNC_DELETIONS] : [];
    var delSheetRows = [];
    if (incomingDelRows.length > 1) {
      var delHdr = incomingDelRows[0];
      var dTabIdx = delHdr.indexOf('Sheet_Tab');
      var dIdIdx = delHdr.indexOf('Record_ID');
      var dModeIdx = delHdr.indexOf('Deletion_Mode');
      var dRestIdx = delHdr.indexOf('Restored_At');
      var dDelAtIdx = delHdr.indexOf('Deleted_At');
      for (var dr = 1; dr < incomingDelRows.length; dr++) {
        var dRow = incomingDelRows[dr];
        if (!dRow || (dRestIdx !== -1 && String(dRow[dRestIdx] || '').trim() !== '')) continue;
        var dt = dTabIdx !== -1 ? String(dRow[dTabIdx] || '').trim() : '';
        var di = dIdIdx !== -1 ? String(dRow[dIdIdx] || '').trim().toUpperCase() : '';
        if (!dt || !di) continue;
        var dObj = {};
        for (var dc = 0; dc < delHdr.length; dc++) dObj[delHdr[dc]] = dRow[dc];
        var dk = dt + '::' + di;
        var prevD = mergedTombstoneMap[dk];
        if (!prevD) {
          mergedTombstoneMap[dk] = dObj;
        } else if (
          String(prevD.Deletion_Mode || '').toUpperCase() !== 'HARD_DELETE' &&
          (dModeIdx !== -1 && String(dRow[dModeIdx] || '').toUpperCase() === 'HARD_DELETE')
        ) {
          mergedTombstoneMap[dk] = dObj;
        } else if (dDelAtIdx !== -1 && String(dRow[dDelAtIdx] || '') > String(prevD.Deleted_At || '')) {
          mergedTombstoneMap[dk] = dObj;
        }
      }
    }

    var delHeaders = FLEDX_HEADERS[FLEDX_SHEETS.SYNC_DELETIONS] || [];
    if (delHeaders.length > 0) {
      delSheetRows.push(delHeaders);
      var mKeys = Object.keys(mergedTombstoneMap);
      for (var mk = 0; mk < mKeys.length; mk++) {
        var tObj = mergedTombstoneMap[mKeys[mk]];
        delSheetRows.push(delHeaders.map(function (h) { return tObj[h] !== undefined && tObj[h] !== null ? String(tObj[h]) : ''; }));
      }
      snapshot[FLEDX_SHEETS.SYNC_DELETIONS] = delSheetRows;
    }

    var tabs = Object.keys(snapshot);
    var syncedTabs = 0;
    for (var i = 0; i < tabs.length; i++) {
      var tab = tabs[i];
      var rows = snapshot[tab];
      if (!Array.isArray(rows) || rows.length === 0) continue;
      var sheet = ss.getSheetByName(tab);
      if (!sheet) sheet = ss.insertSheet(tab);
      var hdr = rows[0];
      var filteredRows = [hdr];

      // Filter out any row with an active HARD_DELETE tombstone in the merged registry
      var idColForTab = SYNC_TAB_ID_COL_[tab];
      var idColIdx = (idColForTab && tab !== FLEDX_SHEETS.SYNC_DELETIONS) ? hdr.indexOf(idColForTab) : -1;
      for (var rr = 1; rr < rows.length; rr++) {
        if (idColIdx !== -1) {
          var rowIdVal = String((rows[rr] && rows[rr][idColIdx]) || '').trim();
          if (rowIdVal && isRecordTombstonedGas_(tab, rowIdVal, mergedTombstoneMap, 'HARD_DELETE')) {
            continue;
          }
        }
        filteredRows.push(rows[rr]);
      }

      if (tab === FLEDX_SHEETS.ADMIN_USERS && filteredRows.length > 1) {
        var existingAdmRows = getAllRows_(FLEDX_SHEETS.ADMIN_USERS);
        var existingHashByEmail = {};
        var existingPinHashByEmail = {};
        for (var ea = 0; ea < existingAdmRows.length; ea++) {
          var emKey = String(existingAdmRows[ea].AdminEmail || '').trim().toLowerCase();
          var exPh = String(existingAdmRows[ea].PasswordHash || '');
          var exPinH = String(existingAdmRows[ea].PINHash || '');
          if (emKey && exPh && exPh !== '[HASHED_SERVER_SIDE]' && exPh.indexOf('$') !== -1) {
            existingHashByEmail[emKey] = exPh;
          }
          if (emKey && exPinH && exPinH !== '[HASHED_SERVER_SIDE]' && exPinH.indexOf('$') !== -1) {
            existingPinHashByEmail[emKey] = exPinH;
          }
        }
        var emailCol = hdr.indexOf('AdminEmail');
        var hashCol = hdr.indexOf('PasswordHash');
        var pinCol = hdr.indexOf('PINHash');
        if (emailCol !== -1) {
          for (var ar = 1; ar < filteredRows.length; ar++) {
            var rEmail = String(filteredRows[ar][emailCol] || '').trim().toLowerCase();
            if (hashCol !== -1) {
              var rHash = String(filteredRows[ar][hashCol] || '');
              if (!rHash || rHash === '[HASHED_SERVER_SIDE]' || rHash.indexOf('$') === -1) {
                filteredRows[ar][hashCol] = existingHashByEmail[rEmail] || hashSecret_('FledxAdmin@2026');
              }
            }
            if (pinCol !== -1) {
              var rPinHash = String(filteredRows[ar][pinCol] || '');
              if (!rPinHash || rPinHash === '[HASHED_SERVER_SIDE]' || rPinHash.indexOf('$') === -1) {
                filteredRows[ar][pinCol] = existingPinHashByEmail[rEmail] || hashSecret_('1234');
              }
            }
          }
        }
      }
      sheet.clearContents();
      var cols = hdr.length;
      sheet.getRange(1, 1, filteredRows.length, cols).setValues(filteredRows);
      sheet.getRange(1, 1, 1, cols)
        .setFontWeight('bold')
        .setBackground('#102139')
        .setFontColor('#FFFFFF');
      sheet.setFrozenRows(1);
      syncedTabs++;
    }
    SpreadsheetApp.flush();
    try {
      applyApprovalDropdowns_(ss);
    } catch (e) {}
    if (typeof getOrBumpSyncVersion_ === 'function') {
      getOrBumpSyncVersion_('sync', 'FULL_SNAPSHOT_SYNC', String(syncedTabs), admin.AdminEmail);
    }
    return jsonOk_('All ' + syncedTabs + ' tabs synchronized to Google Sheets.', {
      spreadsheetUrl: ss.getUrl(),
      syncedTabs: syncedTabs
    });
  });
}

function handlePullAllToServer_(payload) {
  var email = String(payload.AdminEmail || '').trim().toLowerCase();
  var password = String(payload.Password || '').trim();
  if (!getProp_(PROP_KEYS.SPREADSHEET_ID)) {
    return jsonErr_('Spreadsheet is not provisioned yet.');
  }
  var admin = findRowObj_(FLEDX_SHEETS.ADMIN_USERS, 'AdminEmail', email);
  if (!admin || String(admin.IsActive).toUpperCase() !== 'TRUE' || !verifySecret_(password, admin.PasswordHash)) {
    return jsonErr_('Invalid Apps Script Admin email or password.');
  }
  if (['SUPER_ADMIN', 'ADMIN'].indexOf(admin.Role) === -1) {
    return jsonErr_('Insufficient role permissions for pull.');
  }

  var ss = getSpreadsheet_();
  var tombstoneMap = getActiveTombstoneMapGas_();
  var requestedTabs = Array.isArray(payload.tabs) && payload.tabs.length > 0
    ? payload.tabs
    : Object.keys(FLEDX_HEADERS).filter(function (t) { return t !== FLEDX_SHEETS.DASHBOARD; });

  var snapshot = {};
  for (var i = 0; i < requestedTabs.length; i++) {
    var tab = requestedTabs[i];
    var sheet = ss.getSheetByName(tab);
    if (!sheet) continue;
    var values = sheet.getDataRange().getValues();
    if (values && values.length > 0) {
      var headers = values[0].map(function (c) { return String(c || '').trim(); });
      var idColForTab = SYNC_TAB_ID_COL_[tab];
      var idIdx = (idColForTab && tab !== FLEDX_SHEETS.SYNC_DELETIONS) ? headers.indexOf(idColForTab) : -1;
      var outRows = [headers];
      for (var r = 1; r < values.length; r++) {
        if (idIdx !== -1) {
          var rowId = String((values[r] && values[r][idIdx]) || '').trim();
          if (rowId && isRecordTombstonedGas_(tab, rowId, tombstoneMap, 'HARD_DELETE')) {
            continue;
          }
        }
        outRows.push(values[r].map(function (cell) {
          if (cell instanceof Date) {
            return Utilities.formatDate(cell, 'Asia/Dubai', 'yyyy-MM-dd HH:mm:ss');
          }
          return cell === null || cell === undefined ? '' : String(cell);
        }));
      }
      snapshot[tab] = outRows;
    }
  }
  return jsonOk_('Sheet snapshot pulled.', {
    spreadsheetUrl: ss.getUrl(),
    snapshot: snapshot
  });
}

function handlePullIncrementalChanges_(payload) {
  return handlePullAllToServer_(payload);
}


/****************************************
 * MODULE: SyncTriggers.gs
 ****************************************/

/**
 * FLEDX DELIVERY SERVICE — Google Apps Script Installable Triggers (onEdit, onChange, scheduled reconciliation)
 */

function notifyCloudSyncWebhook_(eventMeta) {
  try {
    var webhookUrl = String(getProp_(PROP_KEYS.CLOUD_WEBHOOK_URL) || '').trim();
    if (!webhookUrl) return;
    var endpoint = webhookUrl.replace(/\/+$/, '') + '/api/google/sync-now';
    UrlFetchApp.fetch(endpoint, {
      method: 'post',
      contentType: 'application/json',
      payload: JSON.stringify(eventMeta || { source: 'APPS_SCRIPT_TRIGGER' }),
      muteHttpExceptions: true
    });
  } catch (e) {}
}

function onEditTrigger_(e) {
  try {
    if (!e || !e.range) return;
    var sheet = e.range.getSheet();
    var sheetName = sheet.getName();
    var row = e.range.getRow();
    if (row <= 1) return;
    var idColName = SYNC_TAB_ID_COL_[sheetName];
    if (!idColName) return;
    var headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
    var idIdx = headers.indexOf(idColName);
    if (idIdx === -1) return;
    var rowValues = sheet.getRange(row, 1, 1, headers.length).getValues()[0];
    var recordId = String(rowValues[idIdx] || '').trim();
    if (!recordId) return;

    var rowObj = {};
    for (var c = 0; c < headers.length; c++) {
      rowObj[String(headers[c] || '')] = rowValues[c];
    }

    // Check if an edit marked Is_Deleted === TRUE on a financially protected row
    if (String(rowObj.Is_Deleted || '').toUpperCase() === 'TRUE') {
      var guard = checkProtectedFinancialDeletionGas_(sheetName, rowObj);
      if (!guard.allowed) {
        var delColIdx = headers.indexOf('Is_Deleted');
        if (delColIdx !== -1) {
          sheet.getRange(row, delColIdx + 1).setValue('FALSE');
        }
        appendSyncAuditGas_(sheetName, recordId, 'SHEET_DELETE_BLOCKED', 'GOOGLE_SHEET', Session.getActiveUser().getEmail() || 'SHEET_EDITOR', 'BLOCKED', guard.reason);
        return;
      }
      recordSheetDeletionTombstoneGas_(sheetName, recordId, Session.getActiveUser().getEmail() || 'SHEET_EDITOR', 'SOFT_DELETE', 'Marked Is_Deleted in Google Sheets');
    }

    var editedCol = String(headers[e.range.getColumn() - 1] || '');
    var iKey = sheetName + ':' + recordId + ':SHEET_EDIT:' + Date.now();
    enqueueSheetSyncEvent_(sheetName, sheetName, recordId, 'UPDATE', 1, Session.getActiveUser().getEmail() || 'SHEET_EDITOR', iKey, 'PENDING', 'Edited column ' + editedCol);
    appendSyncAuditGas_(sheetName, recordId, 'SHEET_ON_EDIT', 'GOOGLE_SHEET', Session.getActiveUser().getEmail() || 'SHEET_EDITOR', 'QUEUED', 'Column ' + editedCol + ' edited on row ' + row);

    notifyCloudSyncWebhook_({
      source: 'APPS_SCRIPT_ON_EDIT',
      tab: sheetName,
      recordId: recordId,
      column: editedCol
    });
  } catch (err) {}
}

function onChangeTrigger_(e) {
  try {
    var changeType = e && e.changeType ? String(e.changeType) : 'OTHER';
    if (changeType === 'REMOVE_ROW' || changeType === 'INSERT_ROW' || changeType === 'EDIT') {
      appendSyncAuditGas_('SPREADSHEET', 'GLOBAL', 'SHEET_ON_CHANGE_' + changeType, 'GOOGLE_SHEET', Session.getActiveUser().getEmail() || 'SHEET_EDITOR', 'QUEUED', 'Detected changeType=' + changeType);
      notifyCloudSyncWebhook_({
        source: 'APPS_SCRIPT_ON_CHANGE',
        changeType: changeType
      });
    }
  } catch (err) {}
}

function scheduledSyncReconciliationTrigger_() {
  try {
    notifyCloudSyncWebhook_({
      source: 'APPS_SCRIPT_SCHEDULED_RECONCILIATION'
    });
    appendSyncAuditGas_('SYSTEM', 'SCHEDULED', 'TRIGGER_RECONCILIATION', 'APPS_SCRIPT', 'TIME_TRIGGER', 'OK', 'Scheduled 10-minute reconciliation heartbeat executed.');
  } catch (err) {}
}

function ensureSyncTriggersInstalled_() {
  var ss = getSpreadsheet_();
  var triggers = ScriptApp.getProjectTriggers();
  var hasOnEdit = false;
  var hasOnChange = false;
  var hasScheduled = false;

  for (var i = 0; i < triggers.length; i++) {
    var fn = triggers[i].getHandlerFunction();
    if (fn === 'onEditTrigger_') hasOnEdit = true;
    if (fn === 'onChangeTrigger_') hasOnChange = true;
    if (fn === 'scheduledSyncReconciliationTrigger_') hasScheduled = true;
  }

  if (!hasOnEdit) {
    ScriptApp.newTrigger('onEditTrigger_').forSpreadsheet(ss).onEdit().create();
  }
  if (!hasOnChange) {
    ScriptApp.newTrigger('onChangeTrigger_').forSpreadsheet(ss).onChange().create();
  }
  if (!hasScheduled) {
    ScriptApp.newTrigger('scheduledSyncReconciliationTrigger_').timeBased().everyMinutes(10).create();
  }
  if (typeof ensureDailyMulkiyaTrigger_ === 'function') {
    ensureDailyMulkiyaTrigger_();
  }
  return {
    hasOnEdit: true,
    hasOnChange: true,
    hasScheduled: true
  };
}

/**
 * Run once manually from the Apps Script Editor if only updating triggers.
 */
function setupFledxTriggers() {
  return ensureSyncTriggersInstalled_();
}


/****************************************
 * MODULE: Setup.gs
 ****************************************/

/**
 * FLEDX DELIVERY SERVICE — Idempotent System Setup Script
 * Run setupFledxSystem() once from the Apps Script Editor to provision all 27 Sheets tabs & private Drive folders.
 */

/**
 * Small retry helper for transient Google Sheets service timeouts.
 */
function retrySheetsOp_(fn, label, maxAttempts) {
  var attempts = maxAttempts || 3;
  var lastErr = null;
  for (var a = 1; a <= attempts; a++) {
    try {
      return fn();
    } catch (err) {
      lastErr = err;
      var msg = String(err && err.message ? err.message : err);
      var isRetryable =
        msg.indexOf('timed out') !== -1 ||
        msg.indexOf('Service Spreadsheets') !== -1 ||
        msg.indexOf('try again') !== -1 ||
        msg.indexOf('Internal error') !== -1;
      if (!isRetryable || a >= attempts) throw err;
      Logger.log('Retrying "' + (label || 'sheets op') + '" (attempt ' + (a + 1) + '/' + attempts + '): ' + msg);
      Utilities.sleep(1200 * a);
    }
  }
  throw lastErr;
}

/**
 * Optional one-click helper: run from Apps Script Editor if Script Properties
 * still point to an old Spreadsheet ID and you want to switch to the Master Sheet.
 */
function switchToMasterFledxSpreadsheet() {
  var props = PropertiesService.getScriptProperties();
  props.setProperty(PROP_KEYS.SPREADSHEET_ID, DEFAULT_CENTRAL_SPREADSHEET_ID);
  Logger.log('Switched SPREADSHEET_ID to Master Sheet: ' + DEFAULT_CENTRAL_SPREADSHEET_ID);
  return { spreadsheetId: DEFAULT_CENTRAL_SPREADSHEET_ID };
}

function buildSheetMap_(ss) {
  var map = {};
  var sheets = retrySheetsOp_(function () { return ss.getSheets(); }, 'getSheets');
  for (var i = 0; i < sheets.length; i++) {
    map[sheets[i].getName()] = sheets[i];
  }
  return map;
}

function setupFledxSystem(options) {
  var opts = options || {};
  var startedMs = Date.now();
  var MAX_SETUP_MS = 240000; // Stop optional cosmetic steps well before Apps Script 6-min limit
  var props = PropertiesService.getScriptProperties();

  // 1. Open the ONE central FLEDX Spreadsheet (never create a duplicate)
  var ssId = props.getProperty(PROP_KEYS.SPREADSHEET_ID) || DEFAULT_CENTRAL_SPREADSHEET_ID;
  if (!ssId || ssId === '1MvA0FjqNdNYCQQnduEBrrdiIxMdIhm-Ohk-dBhoBgy4') {
    ssId = DEFAULT_CENTRAL_SPREADSHEET_ID;
  }
  props.setProperty(PROP_KEYS.SPREADSHEET_ID, ssId);
  Logger.log('Starting FLEDX setup on Spreadsheet ID: ' + ssId + (ssId !== DEFAULT_CENTRAL_SPREADSHEET_ID ? ' (Master default is ' + DEFAULT_CENTRAL_SPREADSHEET_ID + ')' : ' (Master)'));
  var ss = retrySheetsOp_(function () { return SpreadsheetApp.openById(ssId); }, 'openById(' + ssId + ')');

  // 2. Load ALL existing sheets ONCE (avoids 60+ separate getSheetByName RPC calls)
  var sheetMap = buildSheetMap_(ss);
  var sheetNames = Object.keys(FLEDX_HEADERS);
  var touchedSheets = [];
  var createdCount = 0;
  var updatedHeadersCount = 0;

  for (var i = 0; i < sheetNames.length; i++) {
    var name = sheetNames[i];
    var headers = FLEDX_HEADERS[name];
    var sheet = sheetMap[name];
    var isNewSheet = false;
    if (!sheet) {
      sheet = retrySheetsOp_(function () { return ss.insertSheet(name); }, 'insertSheet:' + name);
      sheetMap[name] = sheet;
      isNewSheet = true;
      createdCount++;
    }

    if (isNewSheet) {
      retrySheetsOp_(function () {
        var hdrRange = sheet.getRange(1, 1, 1, headers.length);
        hdrRange.setValues([headers]);
        hdrRange.setFontWeight('bold').setBackground('#102139').setFontColor('#FFFFFF');
        sheet.setFrozenRows(1);
      }, 'initHeader:' + name);
      touchedSheets.push(sheet);
      continue;
    }

    // Single read of Row 1 only (avoids separate getLastRow + getLastColumn + getValues calls)
    var existingRow = retrySheetsOp_(function () {
      var lastCol = sheet.getLastColumn();
      if (lastCol <= 0) return [];
      return sheet.getRange(1, 1, 1, lastCol).getValues()[0];
    }, 'readHeader:' + name);

    var existingTrimmed = existingRow.map(function (h) { return String(h || '').trim(); });
    var nonEmptyCount = 0;
    var existingSet = {};
    for (var eIdx = 0; eIdx < existingTrimmed.length; eIdx++) {
      if (existingTrimmed[eIdx]) {
        nonEmptyCount++;
        existingSet[existingTrimmed[eIdx]] = true;
      }
    }

    if (nonEmptyCount === 0) {
      retrySheetsOp_(function () {
        var hdrRange = sheet.getRange(1, 1, 1, headers.length);
        hdrRange.setValues([headers]);
        hdrRange.setFontWeight('bold').setBackground('#102139').setFontColor('#FFFFFF');
        sheet.setFrozenRows(1);
      }, 'writeEmptyHeader:' + name);
      updatedHeadersCount++;
      touchedSheets.push(sheet);
    } else {
      var missingCols = [];
      for (var hIdx = 0; hIdx < headers.length; hIdx++) {
        if (!existingSet[headers[hIdx]]) {
          missingCols.push(headers[hIdx]);
        }
      }
      if (missingCols.length > 0) {
        var startCol = existingTrimmed.length + 1;
        while (startCol > 1 && !existingTrimmed[startCol - 2]) {
          startCol--;
        }
        retrySheetsOp_(function () {
          var addRange = sheet.getRange(1, startCol, 1, missingCols.length);
          addRange.setValues([missingCols]);
          addRange.setFontWeight('bold').setBackground('#102139').setFontColor('#FFFFFF');
        }, 'appendCols:' + name);
        updatedHeadersCount++;
        touchedSheets.push(sheet);
      }
    }
  }

  Logger.log('Tabs checked: ' + sheetNames.length + ' (created: ' + createdCount + ', headers updated: ' + updatedHeadersCount + ')');

  // Remove default empty Sheet1 if other tabs exist
  var defaultSheet = sheetMap['Sheet1'];
  if (defaultSheet && Object.keys(sheetMap).length > 1) {
    try {
      if (retrySheetsOp_(function () { return defaultSheet.getLastRow(); }, 'Sheet1.lastRow') === 0) {
        ss.deleteSheet(defaultSheet);
        delete sheetMap['Sheet1'];
      }
    } catch (delErr) {}
  }

  // 3. Create private Google Drive FLEDX folder hierarchy
  var rootFolder = ensureFolder_(props, PROP_KEYS.ROOT_FOLDER_ID, 'FLEDX', null);
  var profileFolder = ensureFolder_(props, PROP_KEYS.RIDER_PROFILE_FOLDER_ID, 'Rider_Profile_Photos', rootFolder);
  var bikePhotosFolder = ensureFolder_(props, PROP_KEYS.BIKE_PHOTOS_FOLDER_ID, 'Bike_Photos', rootFolder);
  var mulkiyaFolder = ensureFolder_(props, PROP_KEYS.MULKIYA_FOLDER_ID, 'Mulkiya_Documents', rootFolder);
  var inspectionFolder = ensureFolder_(props, PROP_KEYS.INSPECTION_FOLDER_ID, 'Inspection_Photos', rootFolder);
  var receivingFolder = ensureFolder_(props, PROP_KEYS.RECEIVING_FOLDER_ID, 'Receiving_Photos', rootFolder);
  var handoverFolder = ensureFolder_(props, PROP_KEYS.HANDOVER_FOLDER_ID, 'Handover_Photos', rootFolder);
  var docsFolder = ensureFolder_(props, PROP_KEYS.DOCS_FOLDER_ID, 'Other_Documents', rootFolder);
  var chatFolder = ensureFolder_(props, PROP_KEYS.CHAT_FOLDER_ID, 'Chat_Attachments', rootFolder);
  var invoicesFolder = ensureFolder_(props, PROP_KEYS.INVOICES_FOLDER_ID, 'Oil_Invoices', rootFolder);
  var oilChangeInvoicesFolder = ensureFolder_(props, PROP_KEYS.OIL_CHANGE_INVOICES_FOLDER_ID, 'Oil_Change_Invoices', rootFolder);
  var partsPhotosFolder = ensureFolder_(props, PROP_KEYS.PARTS_REQUEST_PHOTOS_FOLDER_ID, 'Parts_Request_Photos', rootFolder);
  var repairPhotosFolder = ensureFolder_(props, PROP_KEYS.REPAIR_REQUEST_PHOTOS_FOLDER_ID, 'Repair_Request_Photos', rootFolder);
  var emergencyFolder = ensureFolder_(props, PROP_KEYS.EMERGENCY_ALERTS_FOLDER_ID, 'Emergency_Alerts', rootFolder);

  // Ensure session secret exists
  if (!props.getProperty(PROP_KEYS.SESSION_SECRET)) {
    props.setProperty(PROP_KEYS.SESSION_SECRET, Utilities.getUuid() + '-' + Utilities.getUuid());
  }

  // 4. Seed default lookup tables if empty (exact canonical options)
  seedLookupIfEmpty_(ss, FLEDX_SHEETS.PROJECTS, 'PRJ-', [
    'NOON FOOD', 'KEETA', 'CAREEM', 'AMAZON', 'CAREFOUR', 'TALABAT', 'NOON MINUTES', 'LULU'
  ], sheetMap);
  seedLookupIfEmpty_(ss, FLEDX_SHEETS.BIKE_BRANDS, 'BRD-', [
    'Honda 150', 'Honda 160', 'Saniya', 'Pulsar', 'Hunak'
  ], sheetMap);
  seedLookupIfEmpty_(ss, FLEDX_SHEETS.BIKE_OWNERS, 'OWN-', [
    'FLEDX Delivery Service', 'Easy Lease', 'Noon Food Contractor', 'Star Care', 'Other'
  ], sheetMap);
  seedLookupIfEmpty_(ss, FLEDX_SHEETS.WORK_LOCATIONS, 'LOC-', [
    'HALA CARS', 'ABU DHABI', 'MADINA ZAYED', 'DUBAI', 'AL AIN', 'SHARJAH', 'AJMAN'
  ], sheetMap);

  // 5. Seed default Settings if empty
  var settingsSheet = sheetMap[FLEDX_SHEETS.SETTINGS] || ss.getSheetByName(FLEDX_SHEETS.SETTINGS);
  if (settingsSheet && retrySheetsOp_(function () { return settingsSheet.getLastRow(); }, 'settings.lastRow') <= 1) {
    var activeEmail = Session.getActiveUser().getEmail() || 'admin@fledx.ae';
    var defaultSettings = [
      ['COMPANY_NAME', 'FLEDX Delivery Service', 'Official company name for invoices and branding'],
      ['ALLOW_DUPLICATE_OIL_REQUESTS', 'FALSE', 'Allow multiple simultaneous active oil change requests per bike (TRUE/FALSE)'],
      ['CURRENCY', 'AED', 'Default currency code'],
      ['ADMIN_EMAIL', activeEmail, 'Primary system administrator email'],
      ['TIMEZONE', 'Asia/Dubai', 'Company operational timezone'],
      ['POLLING_INTERVAL_SECONDS', '30', 'Active-screen polling interval in seconds (default 30)']
    ];
    retrySheetsOp_(function () {
      settingsSheet.getRange(2, 1, defaultSettings.length, 3).setValues(defaultSettings);
    }, 'seedSettings');
  }

  // 6. Seed or repair default Super Admins in Admin_Users (never leave [HASHED_SERVER_SIDE] hashes)
  var now = nowDubai_();
  var ownerEmail = (Session.getActiveUser().getEmail() || 'admin@fledx.ae').toLowerCase();
  var existingAdmins = retrySheetsOp_(function () { return getAllRows_(FLEDX_SHEETS.ADMIN_USERS); }, 'getAdmins');
  var ensureSuperAdminRow = function (admId, admName, admEmail) {
    var found = null;
    for (var ai = 0; ai < existingAdmins.length; ai++) {
      if (String(existingAdmins[ai].AdminEmail || '').trim().toLowerCase() === admEmail) {
        found = existingAdmins[ai];
        break;
      }
    }
    if (!found) {
      appendRowObj_(FLEDX_SHEETS.ADMIN_USERS, {
        AdminID: admId,
        AdminName: admName,
        AdminEmail: admEmail,
        PasswordHash: hashSecret_('FledxAdmin@2026'),
        PINHash: hashSecret_('1234'),
        Role: 'SUPER_ADMIN',
        IsActive: 'TRUE',
        CreatedAt: now
      });
    } else {
      var ph = String(found.PasswordHash || '');
      var pinH = String(found.PINHash || '');
      var upd = {};
      if (!ph || ph === '[HASHED_SERVER_SIDE]' || ph.indexOf('$') === -1 || ph.indexOf('scrypt$') === 0) {
        upd.PasswordHash = hashSecret_('FledxAdmin@2026');
        upd.IsActive = 'TRUE';
      }
      if (!pinH || pinH === '[HASHED_SERVER_SIDE]' || pinH.indexOf('$') === -1 || pinH.indexOf('scrypt$') === 0) {
        upd.PINHash = hashSecret_('1234');
      }
      if (Object.keys(upd).length > 0) {
        updateRowObj_(FLEDX_SHEETS.ADMIN_USERS, found._rowIndex, upd);
      }
    }
  };
  ensureSuperAdminRow('ADM-001', 'FLEDX Super Admin', ownerEmail);
  if (ownerEmail !== 'admin@fledx.ae') {
    ensureSuperAdminRow('ADM-002', 'FLEDX Sync Bridge Admin', 'admin@fledx.ae');
  }

  // 7. Seed clearly marked DEMO/TEST records only if Riders and Bikes are completely empty
  var ridersSheet = sheetMap[FLEDX_SHEETS.RIDERS] || ss.getSheetByName(FLEDX_SHEETS.RIDERS);
  var bikesSheet = sheetMap[FLEDX_SHEETS.BIKES] || ss.getSheetByName(FLEDX_SHEETS.BIKES);
  if (ridersSheet && bikesSheet &&
      retrySheetsOp_(function () { return ridersSheet.getLastRow(); }, 'riders.lastRow') <= 1 &&
      retrySheetsOp_(function () { return bikesSheet.getLastRow(); }, 'bikes.lastRow') <= 1) {
    var ts = nowDubai_();
    ridersSheet.appendRow([
      'FLD-1001', '[DEMO] Ahmed Khan', '+971500001001', 'ahmed@fledx.ae', 'NOON FOOD', 'Honda 150',
      'FLEDX Delivery Service', 'ABU DHABI', '', hashSecret_('1234'), 'APPROVED',
      ts, 'ADM-001', ts, '', '', ts, ts
    ]);
    bikesSheet.appendRow([
      'BIKE-1001', 'Honda 150', '[DEMO] CG150', 'AD 12345', 'CHS-DEMO-1001',
      'ENG-DEMO-1001', 20000, 'ASSIGNED', 'FLEDX Delivery Service', 'ABU DHABI', '',
      '', '', ts, ts
    ]);
    (sheetMap[FLEDX_SHEETS.LIVE_ASSIGNED_BIKES] || ss.getSheetByName(FLEDX_SHEETS.LIVE_ASSIGNED_BIKES)).appendRow([
      'ASN-DEMO-1001', 'FLD-1001', '[DEMO] Ahmed Khan', 'BIKE-1001', 'Honda 150',
      'AD 12345', 'ABU DHABI', ts, 'ACTIVE', ts
    ]);
    (sheetMap[FLEDX_SHEETS.HANDOVER] || ss.getSheetByName(FLEDX_SHEETS.HANDOVER)).appendRow([
      'HND-DEMO-1001', 'FLD-1001', '[DEMO] Ahmed Khan', 'BIKE-1001', 'AD 12345',
      'Honda 150', 'FLEDX Delivery Service', 'NOON FOOD', 'ABU DHABI', 'Yes', 'Yes', '',
      ts.split(' ')[0], '09:00', 'admin@fledx.ae', '[DEMO TEST DATA] Initial demo handover', ts
    ]);
    (sheetMap[FLEDX_SHEETS.OIL_BASELINE_KM] || ss.getSheetByName(FLEDX_SHEETS.OIL_BASELINE_KM)).appendRow([
      'BASE-DEMO-1001', 'BIKE-1001', 'AD 12345', 20000,
      ts.split(' ')[0], '[DEMO] Initial baseline odometer reading', 'admin@fledx.ae', ts
    ]);
  }

  // 8. Seed initial official Oil_Change_Parts catalogue if empty
  var partsSheet = sheetMap[FLEDX_SHEETS.OIL_CHANGE_PARTS] || ss.getSheetByName(FLEDX_SHEETS.OIL_CHANGE_PARTS);
  if (partsSheet && retrySheetsOp_(function () { return partsSheet.getLastRow(); }, 'parts.lastRow') <= 1) {
    var ptsTs = nowDubai_();
    var initParts = [
      ['PRT-1001', 'Engine Oil 10W-40 Full Synthetic (1L)', 'OIL-10W40-1L', 'Engine Oil', 'Official FLEDX approved 10W-40 synthetic motorcycle oil.', 35],
      ['PRT-1002', 'Engine Oil Filter', 'FLT-ENG-01', 'Filters', 'Standard OEM oil filter cartridge for delivery bikes.', 18],
      ['PRT-1003', 'Air Filter Element', 'FLT-AIR-02', 'Filters', 'High-dust UAE delivery air filter assembly.', 25],
      ['PRT-1004', 'Spark Plug Standard', 'IGN-SPK-01', 'Ignition', 'Standard motorcycle spark plug.', 20],
      ['PRT-1005', 'Front Brake Pads Set', 'BRK-FRT-01', 'Brakes', 'Front disc brake pad pair.', 45],
      ['PRT-1006', 'Rear Brake Shoes / Pads', 'BRK-RR-02', 'Brakes', 'Rear brake lining/pad set.', 40],
      ['PRT-1007', 'Chain & Sprocket Kit', 'DRV-CHN-01', 'Drivetrain', 'Complete heavy-duty chain and sprocket set.', 110]
    ];
    var partRows = [];
    var priceHistRows = [];
    for (var pIdx = 0; pIdx < initParts.length; pIdx++) {
      var pt = initParts[pIdx];
      partRows.push([pt[0], pt[1], pt[2], pt[3], pt[4], pt[5], 'ACTIVE', 'admin@fledx.ae', ptsTs, 'admin@fledx.ae', ptsTs]);
      priceHistRows.push(['PPH-INIT-' + (1001 + pIdx), pt[0], pt[1], 0, pt[5], 'Initial official catalogue price', 'admin@fledx.ae', ptsTs]);
    }
    retrySheetsOp_(function () {
      partsSheet.getRange(2, 1, partRows.length, partRows[0].length).setValues(partRows);
      var pphSheet = sheetMap[FLEDX_SHEETS.PARTS_PRICE_HISTORY] || ss.getSheetByName(FLEDX_SHEETS.PARTS_PRICE_HISTORY);
      if (pphSheet) {
        pphSheet.getRange(2, 1, priceHistRows.length, priceHistRows[0].length).setValues(priceHistRows);
      }
    }, 'seedParts');
  }

  populateDashboardSheet_(ss, sheetMap);

  // Only run dropdowns & formatting on touched/new sheets (or full pass if explicitly requested via { fullFormat: true })
  // This prevents hitting Apps Script's Spreadsheet timeout when 60+ tabs already exist.
  if (Date.now() - startedMs < MAX_SETUP_MS && !opts.skipFormatting) {
    try {
      applyApprovalDropdowns_(ss, sheetMap);
    } catch (ddErr) {
      Logger.log('Skipped dropdowns due to transient error: ' + ddErr);
    }
    try {
      if (opts.fullFormat === true) {
        formatAllFledxSheets_(ss, Object.keys(sheetMap).map(function (k) { return sheetMap[k]; }));
      } else if (touchedSheets.length > 0) {
        formatAllFledxSheets_(ss, touchedSheets);
      }
    } catch (fmtErr) {
      Logger.log('Skipped formatting pass (run formatFledxSheets() separately anytime): ' + fmtErr);
    }
  } else {
    Logger.log('Skipped heavy formatting to keep setup fast. Run formatFledxSheets() separately if desired.');
  }

  ensureDailyMulkiyaTrigger_();
  try {
    if (typeof ensureSyncTriggersInstalled_ === 'function') {
      ensureSyncTriggersInstalled_();
    }
  } catch (trigErr) {}

  Logger.log('FLEDX Setup Complete in ' + Math.round((Date.now() - startedMs) / 1000) + 's!');
  Logger.log('Spreadsheet URL: ' + ss.getUrl());
  Logger.log('Root Drive Folder URL: ' + rootFolder.getUrl());
  Logger.log('Oil Change Invoices Folder ID: ' + oilChangeInvoicesFolder.getId());
  Logger.log('Parts Request Photos Folder ID: ' + partsPhotosFolder.getId());
  Logger.log('Repair Request Photos Folder ID: ' + repairPhotosFolder.getId());
  Logger.log('Emergency Alerts Folder ID: ' + emergencyFolder.getId());

  return {
    spreadsheetId: ssId,
    spreadsheetUrl: ss.getUrl(),
    rootFolderUrl: rootFolder.getUrl(),
    createdTabs: createdCount,
    updatedHeaderTabs: updatedHeadersCount
  };
}

/**
 * Optional standalone cosmetic formatter (run separately if you want full styling/banding across all tabs).
 */
function formatFledxSheets() {
  var ssId = PropertiesService.getScriptProperties().getProperty(PROP_KEYS.SPREADSHEET_ID) || DEFAULT_CENTRAL_SPREADSHEET_ID;
  var ss = retrySheetsOp_(function () { return SpreadsheetApp.openById(ssId); }, 'openById');
  var sheetMap = buildSheetMap_(ss);
  applyApprovalDropdowns_(ss, sheetMap);
  formatAllFledxSheets_(ss, Object.keys(sheetMap).map(function (k) { return sheetMap[k]; }));
  Logger.log('Formatted all ' + Object.keys(sheetMap).length + ' FLEDX tabs.');
}

function ensureFolder_(props, propKey, folderName, parentFolder) {
  var existingId = props.getProperty(propKey);
  if (existingId) {
    try {
      var f = DriveApp.getFolderById(existingId);
      if (!f.isTrashed()) return f;
    } catch (e) {}
  }
  var folder = parentFolder ? parentFolder.createFolder(folderName) : DriveApp.createFolder(folderName);
  folder.setSharing(DriveApp.Access.PRIVATE, DriveApp.Permission.NONE);
  props.setProperty(propKey, folder.getId());
  return folder;
}

function seedLookupIfEmpty_(ss, sheetName, prefix, items, sheetMap) {
  var sheet = (sheetMap && sheetMap[sheetName]) || ss.getSheetByName(sheetName);
  if (!sheet) return;
  if (retrySheetsOp_(function () { return sheet.getLastRow(); }, sheetName + '.lastRow') > 1) return;
  var rows = [];
  for (var i = 0; i < items.length; i++) {
    var num = ('00' + (i + 1)).slice(-3);
    rows.push([prefix + num, items[i], 'TRUE']);
  }
  retrySheetsOp_(function () { sheet.getRange(2, 1, rows.length, 3).setValues(rows); }, 'seed:' + sheetName);
}

function applyApprovalDropdowns_(ss, sheetMap) {
  var rules = [
    { sheetName: FLEDX_SHEETS.RIDERS, column: 'Status', values: ['PENDING', 'APPROVED', 'REJECTED', 'SUSPENDED'] },
    { sheetName: FLEDX_SHEETS.MECHANICS, column: 'Status', values: ['PENDING', 'APPROVED', 'REJECTED', 'SUSPENDED', 'INACTIVE'] },
    { sheetName: FLEDX_SHEETS.MECHANICS, column: 'Role', values: ['OIL_CHANGE_MECHANIC', 'WORKSHOP_MECHANIC'] },
    { sheetName: FLEDX_SHEETS.MECHANICS, column: 'IsActive', values: ['TRUE', 'FALSE'] },
    {
      sheetName: FLEDX_SHEETS.MECHANIC_ASSIGNMENTS,
      column: 'Assignment_Status',
      values: ['ASSIGNED', 'ACCEPTED', 'IN_PROGRESS', 'PENDING_VERIFICATION', 'COMPLETED', 'RETURNED', 'REASSIGNED']
    },
    {
      sheetName: FLEDX_SHEETS.OIL_CHANGE,
      column: 'Workflow_Status',
      values: [
        'PENDING_ADMIN_APPROVAL',
        'REJECTED',
        'APPROVED_WAITING_MECHANIC',
        'MECHANIC_ACCEPTED',
        'SERVICE_IN_PROGRESS',
        'COMPLETED_PENDING_ADMIN_VERIFICATION',
        'COMPLETED',
        'RETURNED_FOR_CORRECTION'
      ]
    },
    { sheetName: FLEDX_SHEETS.OIL_CHANGE, column: 'Admin_Status', values: ['PENDING', 'APPROVED', 'REJECTED'] },
    { sheetName: FLEDX_SHEETS.OIL_CHANGE, column: 'Final_Admin_Status', values: ['PENDING', 'APPROVED', 'REJECTED'] },
    { sheetName: FLEDX_SHEETS.DOCUMENTS, column: 'ReviewStatus', values: ['PENDING', 'APPROVED', 'REJECTED', 'EXPIRED'] },
    { sheetName: FLEDX_SHEETS.REQUESTS, column: 'Status', values: ['PENDING', 'IN_PROGRESS', 'APPROVED', 'REJECTED', 'COMPLETED'] },
    { sheetName: FLEDX_SHEETS.PENALTY_RECORDS, column: 'ApprovalStatus', values: ['PENDING', 'APPROVED', 'REJECTED', 'CANCELLED', 'DISPUTED'] },
    { sheetName: FLEDX_SHEETS.PENALTY_RECORDS, column: 'PaymentStatus', values: ['N/A', 'UNPAID', 'PARTIALLY_PAID', 'PAID', 'CANCELLED'] },
    { sheetName: FLEDX_SHEETS.MECHANIC_OVERTIME, column: 'ApprovalStatus', values: ['PENDING', 'APPROVED', 'REJECTED'] },
    { sheetName: FLEDX_SHEETS.EMERGENCY_ALERTS, column: 'Status', values: ['OPEN', 'IN_PROGRESS', 'RESOLVED'] },
    { sheetName: FLEDX_SHEETS.TEAM_CONTACTS, column: 'Status', values: ['ACTIVE', 'INACTIVE'] },
    { sheetName: FLEDX_SHEETS.OIL_CHANGE_PARTS, column: 'Active_Status', values: ['ACTIVE', 'INACTIVE'] },
    { sheetName: FLEDX_SHEETS.RIDER_PART_REQUESTS, column: 'Workflow_Status', values: ['PENDING_ADMIN_APPROVAL', 'APPROVED', 'REJECTED'] },
    { sheetName: FLEDX_SHEETS.REPAIR_REQUESTS, column: 'Workflow_Status', values: ['PENDING_ADMIN_APPROVAL', 'APPROVED', 'IN_PROGRESS', 'COMPLETED', 'REJECTED'] },
    { sheetName: FLEDX_SHEETS.OTHER_PART_REQUESTS, column: 'Workflow_Status', values: ['PENDING_ADMIN_APPROVAL', 'APPROVED', 'REJECTED'] },
    { sheetName: FLEDX_SHEETS.OIL_CHANGE_INVOICES, column: 'Invoice_Status', values: ['PENDING_ADMIN_VERIFICATION', 'APPROVED', 'RETURNED_FOR_CORRECTION'] }
  ];

  var map = sheetMap || buildSheetMap_(ss);
  for (var i = 0; i < rules.length; i++) {
    var ruleDef = rules[i];
    var sheet = map[ruleDef.sheetName];
    if (!sheet) continue;
    var headers = FLEDX_HEADERS[ruleDef.sheetName] || [];
    var colIdx = headers.indexOf(ruleDef.column);
    if (colIdx === -1) continue;
    try {
      var validation = SpreadsheetApp.newDataValidation()
        .requireValueInList(ruleDef.values, true)
        .setAllowInvalid(true)
        .build();
      var maxRows = Math.max(sheet.getMaxRows(), 500);
      sheet.getRange(2, colIdx + 1, maxRows - 1, 1).setDataValidation(validation);
    } catch (e) {}
  }
}

function populateDashboardSheet_(ss, sheetMap) {
  var sheet = (sheetMap && sheetMap[FLEDX_SHEETS.DASHBOARD]) || ss.getSheetByName(FLEDX_SHEETS.DASHBOARD);
  if (!sheet) sheet = ss.insertSheet(FLEDX_SHEETS.DASHBOARD, 0);
  // Preserve existing Dashboard rows & formatting if already populated
  if (retrySheetsOp_(function () { return sheet.getLastRow(); }, 'Dashboard.lastRow') > 1) return;
  var ts = nowDubai_();
  var rows = [
    FLEDX_HEADERS.Dashboard,
    ['Riders', 'Total Riders', '=MAX(0, COUNTA(Riders!A2:A))', 'ACTIVE', ts],
    ['Riders', 'Active (Approved) Riders', '=COUNTIF(Riders!K2:K, "APPROVED")', 'APPROVED', ts],
    ['Riders', 'Pending Rider Approvals', '=COUNTIF(Riders!K2:K, "PENDING")', 'PENDING', ts],
    ['Bikes', 'Total Bikes', '=MAX(0, COUNTA(Bikes!A2:A))', 'ACTIVE', ts],
    ['Bikes', 'Available Bikes', '=COUNTIF(Bikes!H2:H, "AVAILABLE")', 'AVAILABLE', ts],
    ['Bikes', 'Assigned Bikes', '=COUNTIF(Bikes!H2:H, "ASSIGNED")', 'ASSIGNED', ts],
    ['Bikes', 'Parking Bikes', '=COUNTIF(Bikes!H2:H, "PARKING")', 'PARKING', ts],
    ['Bikes', 'Maintenance Bikes', '=COUNTIF(Bikes!H2:H, "MAINTENANCE")', 'MAINTENANCE', ts],
    ['Mulkiya', 'Valid Mulkiya (>30d)', '=COUNTIF(Bikes!O2:O, "VALID")', 'VALID', ts],
    ['Mulkiya', 'Expiring Soon Mulkiya (<=30d)', '=COUNTIF(Bikes!O2:O, "EXPIRING_SOON")+COUNTIF(Bikes!O2:O, "URGENT")', 'EXPIRING_SOON', ts],
    ['Mulkiya', 'Urgent Mulkiya (<=7d)', '=COUNTIF(Bikes!O2:O, "URGENT")', 'URGENT', ts],
    ['Mulkiya', 'Expired Mulkiya', '=COUNTIF(Bikes!O2:O, "EXPIRED")', 'EXPIRED', ts],
    ['Workflows', 'Pending Oil Change Requests', '=COUNTIF(Oil_Change!AA2:AA, "PENDING_ADMIN_APPROVAL")+COUNTIF(Oil_Change!AA2:AA, "COMPLETED_PENDING_ADMIN_VERIFICATION")', 'PENDING_ADMIN_APPROVAL', ts],
    ['Workflows', 'Pending Parts Approval', '=COUNTIF(Rider_Part_Requests!L2:L, "PENDING_ADMIN_APPROVAL")', 'PENDING_ADMIN_APPROVAL', ts],
    ['Workflows', 'Pending Repair Requests', '=COUNTIF(Repair_Requests!K2:K, "PENDING_ADMIN_APPROVAL")', 'PENDING_ADMIN_APPROVAL', ts]
  ];
  retrySheetsOp_(function () { sheet.getRange(1, 1, rows.length, 5).setValues(rows); }, 'populateDashboard');
}

function formatAllFledxSheets_(ss, targetSheets) {
  var sheets = targetSheets && targetSheets.length ? targetSheets : ss.getSheets();
  for (var s = 0; s < sheets.length; s++) {
    var sheet = sheets[s];
    if (!sheet) continue;
    var name = sheet.getName();
    var lastCol = Math.max(sheet.getLastColumn(), (FLEDX_HEADERS[name] || []).length, 1);
    var lastRow = Math.max(sheet.getLastRow(), 1);
    var headerRange = sheet.getRange(1, 1, 1, lastCol);
    headerRange
      .setFontFamily('Inter')
      .setFontSize(10)
      .setFontWeight('bold')
      .setBackground('#102139')
      .setFontColor('#FFFFFF')
      .setVerticalAlignment('middle');
    sheet.setRowHeight(1, 34);
    sheet.setFrozenRows(1);

    if (lastRow > 1) {
      var dataRange = sheet.getRange(2, 1, lastRow - 1, lastCol);
      dataRange
        .setFontFamily('Inter')
        .setFontSize(10)
        .setVerticalAlignment('middle');
    }

    // Add alternating row banding safely (prevents SpreadsheetApp.Range.applyRowBanding exceptions)
    try {
      var maxRowsB = sheet.getMaxRows();
      var maxColsB = sheet.getMaxColumns();
      var targetRowsB = Math.min(Math.max(lastRow, 2), maxRowsB);
      var targetColsB = Math.min(Math.max(lastCol, 1), maxColsB);
      if (targetRowsB >= 2 && targetColsB >= 1 && SpreadsheetApp.BandingTheme && SpreadsheetApp.BandingTheme.LIGHT_GREY) {
        var bandings = sheet.getBandings ? sheet.getBandings() : [];
        var hasOverlap = false;
        for (var bi = 0; bi < bandings.length; bi++) {
          var br = bandings[bi].getRange();
          if (br && br.getRow() <= targetRowsB && br.getLastRow() >= 1 && br.getColumn() <= targetColsB && br.getLastColumn() >= 1) {
            hasOverlap = true;
            break;
          }
        }
        var bRange = sheet.getRange(1, 1, targetRowsB, targetColsB);
        var merged = bRange.getMergedRanges ? bRange.getMergedRanges() : [];
        if (!hasOverlap && (!merged || merged.length === 0)) {
          bRange.applyRowBanding(SpreadsheetApp.BandingTheme.LIGHT_GREY, true, false);
        }
      }
    } catch (bandErr) {
      Logger.log('Skipped row banding on ' + name + ': ' + bandErr);
    }

    // Filter on data tables
    try {
      if (name !== FLEDX_SHEETS.DASHBOARD && !sheet.getFilter() && lastRow >= 1) {
        sheet.getRange(1, 1, Math.max(lastRow, 1), lastCol).createFilter();
      }
    } catch (e) {}

    // AED currency formatting & Date formatting by header name (Settings col B kept Plain Text so timestamps stay strings)
    var headers = FLEDX_HEADERS[name] || [];
    if (name === FLEDX_SHEETS.SETTINGS) {
      try {
        sheet.getRange(2, 2, Math.max(lastRow - 1, 200), 1).setNumberFormat('@');
      } catch (fmtSettingsErr) {}
    }
    if (lastRow > 1 && headers.length > 0) {
      for (var c = 0; c < headers.length; c++) {
        var h = String(headers[c]);
        if (h.indexOf('AED') !== -1 || h === 'PenaltyAmount' || h === 'ProposedAmount' || h === 'FinalAmount' || h === 'PaidAmount' || h === 'OutstandingBalance' || h === 'TotalInvoice' || h === 'LaborCost' || h === 'PartsCost' || h === 'OilCost') {
          sheet.getRange(2, c + 1, lastRow - 1, 1).setNumberFormat('#,##0.00 "AED"');
        } else if (h === 'MulkiyaExpiry' || h === 'Mulkiya_Expiry_Date' || h === 'ExpiryDate' || h === 'ServiceDate' || h === 'Service_Completion_Date' || h === 'PenaltyDate') {
          sheet.getRange(2, c + 1, lastRow - 1, 1).setNumberFormat('yyyy-mm-dd');
        }
      }
    }

    // Conditional status coloring across status columns
    try {
      var rules = [];
      var targetRange = sheet.getRange(2, 1, Math.max(lastRow - 1, 100), lastCol);
      var greenTerms = ['APPROVED', 'ACTIVE', 'VALID', 'COMPLETED', 'RESOLVED', 'PAID'];
      var yellowTerms = ['PENDING', 'PENDING_ADMIN_APPROVAL', 'PENDING ADMIN APPROVAL', 'EXPIRING_SOON', 'APPROVED_WAITING_MECHANIC', 'MECHANIC_ACCEPTED', 'IN_PROGRESS', 'SERVICE_IN_PROGRESS', 'COMPLETED_PENDING_ADMIN_VERIFICATION', 'PARTIALLY_PAID'];
      var orangeTerms = ['URGENT', 'RETURNED_FOR_CORRECTION', 'MAINTENANCE', 'OPEN', 'UNPAID', 'DISPUTED'];
      var redTerms = ['EXPIRED', 'REJECTED', 'SUSPENDED'];
      var greyTerms = ['NOT_UPLOADED', 'REPLACED', 'INACTIVE', 'CANCELLED', 'N/A'];

      var addEqRules = function (terms, bg, fg) {
        for (var t = 0; t < terms.length; t++) {
          rules.push(SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo(terms[t]).setBackground(bg).setFontColor(fg).setBold(true).setRanges([targetRange]).build());
        }
      };
      addEqRules(greenTerms, '#ECFDF5', '#047857');
      addEqRules(yellowTerms, '#FFFBEB', '#B45309');
      addEqRules(orangeTerms, '#FFF7ED', '#C2410C');
      addEqRules(redTerms, '#FEF2F2', '#B91C1C');
      addEqRules(greyTerms, '#F1F5F9', '#475569');
      sheet.setConditionalFormatRules(rules);
    } catch (e) {}

    try {
      sheet.autoResizeColumns(1, Math.min(lastCol, 24));
    } catch (e) {}
  }
}

function ensureDailyMulkiyaTrigger_() {
  var triggers = ScriptApp.getProjectTriggers();
  for (var i = 0; i < triggers.length; i++) {
    if (triggers[i].getHandlerFunction() === 'checkMulkiyaExpiryDaily_') {
      return;
    }
  }
  ScriptApp.newTrigger('checkMulkiyaExpiryDaily_')
    .timeBased()
    .atHour(6)
    .everyDays(1)
    .create();
}



/****************************************
 * MODULE: Auth.gs
 ****************************************/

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


/****************************************
 * MODULE: Rider.gs
 ****************************************/

/**
 * FLEDX DELIVERY SERVICE — Rider Dashboard, Profile, Requests & Notifications
 */

function handleGetDropdownData_() {
  var activeOnly = function (sheetName, nameCol) {
    return getAllRows_(sheetName).filter(function (r) {
      return String(r.IsActive).toUpperCase() === 'TRUE';
    }).map(function (r) {
      return r[nameCol];
    });
  };
  return jsonOk_('Dropdowns loaded.', {
    projects: activeOnly(FLEDX_SHEETS.PROJECTS, 'ProjectName'),
    bikeBrands: activeOnly(FLEDX_SHEETS.BIKE_BRANDS, 'BrandName'),
    bikeOwners: activeOnly(FLEDX_SHEETS.BIKE_OWNERS, 'OwnerName'),
    workLocations: activeOnly(FLEDX_SHEETS.WORK_LOCATIONS, 'LocationName')
  });
}

function roundAedGas_(v) {
  var n = Number(v || 0);
  if (!isFinite(n)) return 0;
  return Math.round(n * 100) / 100;
}

function isPenaltyNotDeletedGas_(row) {
  return String(row.Is_Deleted || '').trim().toUpperCase() !== 'TRUE';
}

function normalizePenaltyRecordGas_(rawRow) {
  var created = String(rawRow.CreatedAt || '');
  var penaltyDate = String(rawRow.PenaltyDate || created.slice(0, 10) || '');
  var rawApproval = String(rawRow.ApprovalStatus || 'PENDING').trim().toUpperCase();
  var approvalStatus = rawApproval === 'PENDING_ADMIN_APPROVAL' ? 'PENDING' : (rawApproval || 'PENDING');
  var proposedAmount = roundAedGas_(rawRow.ProposedAmount !== undefined && rawRow.ProposedAmount !== '' ? rawRow.ProposedAmount : rawRow.FinalAmount);
  var finalAmount = roundAedGas_(rawRow.FinalAmount !== undefined && rawRow.FinalAmount !== '' ? rawRow.FinalAmount : rawRow.ProposedAmount);
  var isPayableState = approvalStatus === 'APPROVED' || approvalStatus === 'DISPUTED';

  var rawPayStatus = String(rawRow.PaymentStatus || '').trim().toUpperCase();
  var paidAmount = 0;
  if (isPayableState) {
    if (rawRow.PaidAmount !== undefined && rawRow.PaidAmount !== '' && rawRow.PaidAmount !== null) {
      paidAmount = Math.min(finalAmount, Math.max(0, roundAedGas_(rawRow.PaidAmount)));
    } else if (rawPayStatus === 'PAID') {
      paidAmount = finalAmount;
    }
  }
  var outstandingBalance = isPayableState ? roundAedGas_(Math.max(0, finalAmount - paidAmount)) : 0;

  var paymentStatus = 'N/A';
  if (approvalStatus === 'CANCELLED') {
    paymentStatus = 'CANCELLED';
  } else if (isPayableState) {
    if (finalAmount > 0 && paidAmount >= finalAmount) paymentStatus = 'PAID';
    else if (paidAmount > 0) paymentStatus = 'PARTIALLY_PAID';
    else paymentStatus = 'UNPAID';
  }

  var displayApprovalStatus = approvalStatus === 'PENDING' ? 'PENDING ADMIN APPROVAL' : approvalStatus;
  var displayStatus = displayApprovalStatus;
  if (approvalStatus === 'APPROVED') {
    displayStatus = paymentStatus === 'PAID' ? 'PAID' : (paymentStatus === 'PARTIALLY_PAID' ? 'PARTIALLY PAID' : 'UNPAID');
  }
  var rejectionReason = String(rawRow.RejectionReason || '').trim() || (approvalStatus === 'REJECTED' ? String(rawRow.AdminRemarks || '').trim() : '');

  var copy = {};
  for (var k in rawRow) {
    if (Object.prototype.hasOwnProperty.call(rawRow, k)) copy[k] = rawRow[k];
  }
  copy.PenaltyID = String(rawRow.PenaltyID || '');
  copy.PenaltyDate = penaltyDate;
  copy.Source = String(rawRow.Source || 'ADMIN_MANUAL');
  copy.ReferenceID = String(rawRow.ReferenceID || '');
  copy.RiderID = String(rawRow.RiderID || '').trim().toUpperCase();
  copy.RiderName = String(rawRow.RiderName || rawRow.RiderID || '');
  copy.BikeID = String(rawRow.BikeID || '').trim().toUpperCase();
  copy.RegistrationNumber = String(rawRow.RegistrationNumber || '').trim().toUpperCase();
  copy.ProposedAmount = proposedAmount;
  copy.FinalAmount = finalAmount;
  copy.Amount = finalAmount;
  copy.PaidAmount = paidAmount;
  copy.OutstandingBalance = outstandingBalance;
  copy.PaymentStatus = paymentStatus;
  copy.Reason = String(rawRow.Reason || '');
  copy.Description = String(rawRow.Description || '');
  copy.ApprovalStatus = approvalStatus;
  copy.DisplayApprovalStatus = displayApprovalStatus;
  copy.DisplayStatus = displayStatus;
  copy.RejectionReason = rejectionReason;
  copy.AdminRemarks = String(rawRow.AdminRemarks || '');
  copy.ProposedBy = String(rawRow.ProposedBy || '');
  copy.ReviewedBy = String(rawRow.ReviewedBy || '');
  copy.ReviewedAt = String(rawRow.ReviewedAt || '');
  copy.PaidAt = String(rawRow.PaidAt || '');
  copy.CreatedAt = created;
  copy.UpdatedAt = String(rawRow.UpdatedAt || rawRow.ReviewedAt || created);
  return copy;
}

function computeRiderPenaltySummaryGas_(records) {
  var seen = {};
  var summary = {
    totalCount: 0,
    pendingCount: 0,
    pendingAmountAED: 0,
    approvedCount: 0,
    approvedAmountAED: 0,
    unpaidBalanceAED: 0,
    paidAmountAED: 0,
    rejectedCount: 0,
    cancelledCount: 0,
    disputedCount: 0,
    paidCount: 0,
    unpaidCount: 0,
    partiallyPaidCount: 0
  };
  for (var i = 0; i < records.length; i++) {
    var raw = records[i];
    if (!isPenaltyNotDeletedGas_(raw)) continue;
    var pen = normalizePenaltyRecordGas_(raw);
    if (pen.PenaltyID) {
      if (seen[pen.PenaltyID]) continue;
      seen[pen.PenaltyID] = true;
    }
    summary.totalCount += 1;
    var appStatus = pen.ApprovalStatus;
    var payStatus = pen.PaymentStatus;
    if (appStatus === 'PENDING') {
      summary.pendingCount += 1;
      summary.pendingAmountAED = roundAedGas_(summary.pendingAmountAED + Number(pen.ProposedAmount || pen.FinalAmount));
    } else if (appStatus === 'REJECTED') {
      summary.rejectedCount += 1;
    } else if (appStatus === 'CANCELLED') {
      summary.cancelledCount += 1;
    } else if (appStatus === 'APPROVED' || appStatus === 'DISPUTED') {
      if (appStatus === 'APPROVED') {
        summary.approvedCount += 1;
        summary.approvedAmountAED = roundAedGas_(summary.approvedAmountAED + Number(pen.FinalAmount || 0));
      } else {
        summary.disputedCount += 1;
      }
      summary.paidAmountAED = roundAedGas_(summary.paidAmountAED + Number(pen.PaidAmount || 0));
      summary.unpaidBalanceAED = roundAedGas_(summary.unpaidBalanceAED + Number(pen.OutstandingBalance || 0));
      if (payStatus === 'PAID') summary.paidCount += 1;
      else if (payStatus === 'PARTIALLY_PAID') summary.partiallyPaidCount += 1;
      else summary.unpaidCount += 1;
    }
  }
  return summary;
}

function handleGetRiderDashboard_(payload) {
  var ctx = requireRiderSession_(payload);
  var riderId = ctx.rider.RiderID;
  var riderIdUpper = String(riderId || '').trim().toUpperCase();
  var assignedBike = getActiveBikeForRider_(riderId);
  var unreadNotifs = getAllRows_(FLEDX_SHEETS.NOTIFICATIONS).filter(function (n) {
    return n.RiderID === riderId && String(n.IsRead).toUpperCase() !== 'TRUE';
  }).length;
  var unreadChat = getAllRows_(FLEDX_SHEETS.CHAT_MESSAGES).filter(function (m) {
    return m.RiderID === riderId && m.SenderType === 'ADMIN' && String(m.IsRead).toUpperCase() !== 'TRUE';
  }).length;
  var riderPenalties = getAllRows_(FLEDX_SHEETS.PENALTY_RECORDS).filter(function (p) {
    return isPenaltyNotDeletedGas_(p) && String(p.RiderID || '').trim().toUpperCase() === riderIdUpper;
  });

  return jsonOk_('Dashboard loaded.', {
    rider: sanitizeRider_(ctx.rider),
    assignedBike: assignedBike,
    unreadNotifications: unreadNotifs,
    unreadChatCount: unreadChat,
    penaltySummary: computeRiderPenaltySummaryGas_(riderPenalties)
  });
}

function handleGetMyPenalties_(payload) {
  var ctx = requireRiderSession_(payload);
  var riderIdUpper = String(ctx.rider.RiderID || '').trim().toUpperCase();
  var seen = {};
  var rows = getAllRows_(FLEDX_SHEETS.PENALTY_RECORDS)
    .filter(function (p) {
      return isPenaltyNotDeletedGas_(p) && String(p.RiderID || '').trim().toUpperCase() === riderIdUpper;
    })
    .map(normalizePenaltyRecordGas_)
    .filter(function (p) {
      if (!p.PenaltyID) return true;
      if (seen[p.PenaltyID]) return false;
      seen[p.PenaltyID] = true;
      return true;
    })
    .sort(function (a, b) {
      var da = String(a.PenaltyDate || a.CreatedAt || '');
      var db = String(b.PenaltyDate || b.CreatedAt || '');
      return db.localeCompare(da) || String(b.CreatedAt || '').localeCompare(String(a.CreatedAt || ''));
    });

  return jsonOk_('Rider penalties loaded.', {
    riderId: riderIdUpper,
    penalties: rows,
    summary: computeRiderPenaltySummaryGas_(rows)
  });
}

function handleGetRiderProfile_(payload) {
  var ctx = requireRiderSession_(payload);
  return jsonOk_('Profile loaded.', sanitizeRider_(ctx.rider));
}

function handleUpdateRiderProfile_(payload) {
  var ctx = requireRiderSession_(payload);
  var rider = ctx.rider;
  if (String(rider.ProfileLocked || '').trim().toUpperCase() === 'TRUE') {
    return jsonErr_('Your profile is locked after your one-time update. Please contact Admin for any further changes.');
  }
  var now = nowDubai_();
  // RiderID and Status cannot be edited by the rider
  var updates = {
    FullName: payload.FullName !== undefined ? String(payload.FullName).trim() : rider.FullName,
    Mobile: payload.Mobile !== undefined ? String(payload.Mobile).trim() : rider.Mobile,
    Email: payload.Email !== undefined ? String(payload.Email).trim() : (rider.Email || ''),
    Project: payload.Project !== undefined ? String(payload.Project).trim() : rider.Project,
    BikeBrand: payload.BikeBrand !== undefined ? String(payload.BikeBrand).trim() : rider.BikeBrand,
    BikeOwner: payload.BikeOwner !== undefined ? String(payload.BikeOwner).trim() : rider.BikeOwner,
    WorkLocation: payload.WorkLocation !== undefined ? String(payload.WorkLocation).trim() : rider.WorkLocation,
    ProfileLocked: 'TRUE',
    ProfileUpdatedOnceAt: now,
    UpdatedAt: now
  };
  updateRowObj_(FLEDX_SHEETS.RIDERS, rider._rowIndex, updates);
  logActivity_('RIDER', rider.RiderID, 'PROFILE_UPDATE', 'Rider updated profile fields (profile locked after one-time edit).');
  var refreshed = findRowObj_(FLEDX_SHEETS.RIDERS, 'RiderID', rider.RiderID);
  return jsonOk_('Profile updated and locked. Contact Admin for any further changes.', sanitizeRider_(refreshed));
}

function handleUploadProfilePhoto_(payload) {
  var ctx = requireRiderSession_(payload);
  if (String(ctx.rider.ProfileLocked || '').trim().toUpperCase() === 'TRUE') {
    return jsonErr_('Profile photo cannot be edited because your profile is locked. Please contact Admin for any further changes.');
  }
  var mimeType = String(payload.MimeType || '');
  var base64Data = String(payload.Base64Data || '');
  if (!base64Data || mimeType.indexOf('image/') !== 0) {
    return jsonErr_('Please upload a valid image file.');
  }
  var cleanBase64 = base64Data.indexOf(',') !== -1 ? base64Data.split(',')[1] : base64Data;
  var folderKey = getProp_(PROP_KEYS.RIDER_PROFILE_FOLDER_ID) ? PROP_KEYS.RIDER_PROFILE_FOLDER_ID : PROP_KEYS.DOCS_FOLDER_ID;
  var fileId = savePrivateDriveFile_(
    folderKey,
    ctx.rider.RiderID,
    ctx.rider.RiderID + '_PROFILE_' + (payload.FileName || 'photo.jpg'),
    mimeType,
    cleanBase64
  );
  updateRowObj_(FLEDX_SHEETS.RIDERS, ctx.rider._rowIndex, {
    ProfilePhotoFileID: fileId,
    UpdatedAt: nowDubai_()
  });
  var refreshed = findRowObj_(FLEDX_SHEETS.RIDERS, 'RiderID', ctx.rider.RiderID);
  return jsonOk_('Profile photo uploaded.', { ProfilePhotoFileID: fileId, rider: sanitizeRider_(refreshed) });
}

function handleSubmitRequest_(payload) {
  var ctx = requireRiderSession_(payload);
  var reqType = String(payload.RequestType || '').trim();
  var desc = String(payload.Description || '').trim();
  if (!reqType || !desc) {
    return jsonErr_('Request Type and Description are required.');
  }
  var now = nowDubai_();
  var reqId = generateId_('REQ');
  appendRowObj_(FLEDX_SHEETS.REQUESTS, {
    RequestID: reqId,
    RiderID: ctx.rider.RiderID,
    RequestType: reqType,
    Description: desc,
    RequestDate: now,
    Status: 'PENDING',
    AdminRemarks: '',
    UpdatedAt: now
  });
  logActivity_('RIDER', ctx.rider.RiderID, 'SUBMIT_REQUEST', 'Submitted request ' + reqId + ' (' + reqType + ').');
  return jsonOk_('Request submitted successfully.', { RequestID: reqId });
}

function handleGetMyRequests_(payload) {
  var ctx = requireRiderSession_(payload);
  var rows = getAllRows_(FLEDX_SHEETS.REQUESTS).filter(function (r) {
    return r.RiderID === ctx.rider.RiderID;
  }).reverse();
  return jsonOk_('Requests loaded.', rows);
}

function handleGetMyNotifications_(payload) {
  var ctx = requireRiderSession_(payload);
  var rows = getAllRows_(FLEDX_SHEETS.NOTIFICATIONS).filter(function (n) {
    return n.RiderID === ctx.rider.RiderID;
  }).reverse();
  return jsonOk_('Notifications loaded.', rows);
}

function handleMarkNotificationRead_(payload) {
  var ctx = requireRiderSession_(payload);
  var notifId = String(payload.NotificationID || '').trim();
  var notif = findRowObj_(FLEDX_SHEETS.NOTIFICATIONS, 'NotificationID', notifId);
  if (!notif || notif.RiderID !== ctx.rider.RiderID) {
    return jsonErr_('Notification not found.');
  }
  updateRowObj_(FLEDX_SHEETS.NOTIFICATIONS, notif._rowIndex, { IsRead: 'TRUE' });
  return jsonOk_('Notification marked as read.', null);
}


/****************************************
 * MODULE: Bike.gs
 ****************************************/

/**
 * FLEDX DELIVERY SERVICE — Bike Assignment, Mulkiya Access & History
 */

function getActiveBikeForRider_(riderId) {
  var assignments = getAllRows_(FLEDX_SHEETS.LIVE_ASSIGNED_BIKES);
  var active = null;
  for (var i = 0; i < assignments.length; i++) {
    if (assignments[i].RiderID === riderId && assignments[i].AssignmentStatus === 'ACTIVE') {
      active = assignments[i];
      break;
    }
  }
  if (!active) return null;
  var bike = findRowObj_(FLEDX_SHEETS.BIKES, 'BikeID', active.BikeID);
  if (!bike) return null;
  var info = computeMulkiyaInfo_(bike.MulkiyaExpiry || bike.Mulkiya_Expiry_Date, bike.MulkiyaFileID);
  return {
    AssignmentID: active.AssignmentID,
    AssignedDate: active.AssignedDate,
    AssignmentStatus: active.AssignmentStatus,
    BikeID: bike.BikeID,
    BikeBrand: bike.BikeBrand,
    BikeModel: bike.BikeModel,
    RegistrationNumber: bike.RegistrationNumber,
    BikeOwner: bike.BikeOwner,
    WorkLocation: bike.WorkLocation,
    CurrentKM: Number(bike.CurrentKM || 0),
    BikeStatus: bike.BikeStatus,
    HasMulkiya: Boolean(bike.MulkiyaFileID),
    MulkiyaExpiry: bike.MulkiyaExpiry || '',
    Mulkiya_Expiry_Date: info.Mulkiya_Expiry_Date,
    Mulkiya_Status: info.Mulkiya_Status,
    Days_To_Expiry: info.Days_To_Expiry,
    Indicator_Color: info.Indicator_Color
  };
}

function handleGetCurrentAssignedBike_(payload) {
  var ctx = requireRiderSession_(payload);
  var bike = getActiveBikeForRider_(ctx.rider.RiderID);
  return jsonOk_('Assigned bike loaded.', bike);
}

function handleGetBikeMulkiya_(payload) {
  var ctx = requireRiderSession_(payload);
  var activeBike = getActiveBikeForRider_(ctx.rider.RiderID);
  if (!activeBike) {
    return jsonErr_('No active bike assigned. Mulkiya access is restricted.');
  }
  var bike = findRowObj_(FLEDX_SHEETS.BIKES, 'BikeID', activeBike.BikeID);
  if (!bike || !bike.MulkiyaFileID) {
    return jsonErr_('Mulkiya has not been uploaded for this bike yet.');
  }
  var info = computeMulkiyaInfo_(bike.MulkiyaExpiry || bike.Mulkiya_Expiry_Date, bike.MulkiyaFileID);
  var file = DriveApp.getFileById(bike.MulkiyaFileID);
  var blob = file.getBlob();
  return jsonOk_('Mulkiya loaded securely.', {
    BikeID: bike.BikeID,
    RegistrationNumber: bike.RegistrationNumber,
    MulkiyaExpiry: bike.MulkiyaExpiry,
    Mulkiya_Expiry_Date: info.Mulkiya_Expiry_Date,
    Mulkiya_Status: info.Mulkiya_Status,
    Days_To_Expiry: info.Days_To_Expiry,
    Indicator_Color: info.Indicator_Color,
    FileName: file.getName(),
    MimeType: blob.getContentType(),
    Base64Data: Utilities.base64Encode(blob.getBytes())
  });
}

function handleGetBikeHistory_(payload) {
  var ctx = requireRiderSession_(payload);
  var riderId = ctx.rider.RiderID;
  var handovers = getAllRows_(FLEDX_SHEETS.HANDOVER).filter(function (h) {
    return h.RiderID === riderId;
  });
  var receivings = getAllRows_(FLEDX_SHEETS.RECEIVING).filter(function (r) {
    return r.RiderID === riderId;
  });
  return jsonOk_('Bike history loaded.', {
    handovers: handovers.reverse(),
    receivings: receivings.reverse()
  });
}


/****************************************
 * MODULE: Documents.gs
 ****************************************/

/**
 * FLEDX DELIVERY SERVICE — Private Document Upload & Secure Retrieval
 */

function handleUploadDocument_(payload) {
  var ctx = requireRiderSession_(payload);
  var docType = String(payload.DocumentType || '').trim().toUpperCase();
  var fileName = String(payload.FileName || 'document.jpg').trim();
  var mimeType = String(payload.MimeType || '').trim();
  var base64Data = String(payload.Base64Data || '').trim();
  var expiryDate = String(payload.ExpiryDate || '').trim();

  if (['EMIRATES_ID', 'DRIVING_LICENCE'].indexOf(docType) === -1) {
    return jsonErr_('Riders may only upload EMIRATES_ID or DRIVING_LICENCE.');
  }
  if (!base64Data || !mimeType) {
    return jsonErr_('File payload and MIME type are required.');
  }

  var now = nowDubai_();
  var docId = generateId_('DOC');
  var uploaded = savePrivateDriveFileWithMeta_(
    PROP_KEYS.DOCS_FOLDER_ID,
    ctx.rider.RiderID,
    ctx.rider.RiderID + '_' + docType + '_' + fileName,
    mimeType,
    base64Data,
    {
      fileType: docType,
      relatedRecordId: docId,
      relatedRiderId: ctx.rider.RiderID,
      uploadedBy: ctx.rider.RiderID,
      documentStatus: 'PENDING'
    }
  );

  appendRowObj_(FLEDX_SHEETS.DOCUMENTS, {
    DocumentID: docId,
    RiderID: ctx.rider.RiderID,
    BikeID: '',
    DocumentType: docType,
    DriveFileID: uploaded.fileId,
    File_ID: uploaded.fileId,
    Drive_View_Link: uploaded.driveViewLink,
    Drive_Download_Link: uploaded.driveDownloadLink,
    FileName: fileName,
    UploadDate: now,
    ExpiryDate: expiryDate,
    ReviewStatus: 'PENDING',
    Document_Status: 'PENDING',
    IsReplaced: 'FALSE',
    PreviousDocumentID: '',
    ReplacedByDocID: '',
    ReplacedBy: '',
    ReplacedAt: '',
    AdminRemarks: '',
    ReviewedBy: '',
    ReviewedAt: ''
  });

  logActivity_('RIDER', ctx.rider.RiderID, 'DOCUMENT_UPLOAD', 'Uploaded ' + docType + ' (' + docId + ').');
  return jsonOk_('Document uploaded securely and queued for Admin review.', {
    DocumentID: docId,
    File_ID: uploaded.fileId,
    Drive_View_Link: uploaded.driveViewLink,
    ReviewStatus: 'PENDING'
  });
}

function handleGetMyDocuments_(payload) {
  var ctx = requireRiderSession_(payload);
  var docs = getAllRows_(FLEDX_SHEETS.DOCUMENTS).filter(function (d) {
    return d.RiderID === ctx.rider.RiderID && d.DocumentType !== 'MULKIYA' && String(d.IsReplaced || '').toUpperCase() !== 'TRUE';
  }).reverse();
  return jsonOk_('Documents loaded.', docs);
}

function handleGetDocumentSecurely_(payload) {
  var sess = getSession_(payload && payload.token);
  if (!sess) return jsonErr_('UNAUTHORIZED');
  var docId = String(payload.DocumentID || '').trim();
  var doc = findRowObj_(FLEDX_SHEETS.DOCUMENTS, 'DocumentID', docId);
  if (!doc) return jsonErr_('Document not found.');

  if (sess.type === 'RIDER') {
    if (doc.DocumentType === 'MULKIYA') {
      var activeBike = getActiveBikeForRider_(sess.subjectId);
      if (!activeBike || activeBike.BikeID !== doc.BikeID) {
        return jsonErr_('FORBIDDEN: You do not have active assignment access to this Mulkiya.');
      }
    } else if (doc.RiderID !== sess.subjectId) {
      return jsonErr_('FORBIDDEN: You may only access your own documents.');
    }
  } else if (sess.type !== 'ADMIN') {
    return jsonErr_('UNAUTHORIZED');
  }

  var file = DriveApp.getFileById(doc.DriveFileID);
  var blob = file.getBlob();
  return jsonOk_('Document retrieved securely.', {
    DocumentID: doc.DocumentID,
    FileName: doc.FileName || file.getName(),
    MimeType: blob.getContentType(),
    Base64Data: Utilities.base64Encode(blob.getBytes())
  });
}


/****************************************
 * MODULE: OilChange.gs
 ****************************************/

/**
 * FLEDX DELIVERY SERVICE — 3-Stage Request & Approval Oil Change Workflow (Apps Script)
 * Stage 1: Rider submits Current KM -> PENDING_ADMIN_APPROVAL -> Admin ACCEPT/REJECT -> APPROVED_WAITING_MECHANIC / REJECTED
 * Stage 2: Oil Change Mechanic accepts -> MECHANIC_ACCEPTED -> starts -> SERVICE_IN_PROGRESS -> completes with invoice -> COMPLETED_PENDING_ADMIN_VERIFICATION
 * Stage 3: Admin Final Verification -> COMPLETED (updates Last Approved KM) / RETURNED_FOR_CORRECTION
 */

var ACTIVE_OIL_STATUSES_ = {
  PENDING_ADMIN_APPROVAL: true,
  APPROVED_WAITING_MECHANIC: true,
  MECHANIC_ACCEPTED: true,
  SERVICE_IN_PROGRESS: true,
  COMPLETED_PENDING_ADMIN_VERIFICATION: true,
  RETURNED_FOR_CORRECTION: true
};

function normalizePlate_(val) {
  return String(val || '').replace(/\s+/g, '').toUpperCase();
}

function mapLegacyOilStatus_(raw) {
  var s = String(raw || '').trim().toUpperCase();
  if (s === 'PENDING') return 'PENDING_ADMIN_APPROVAL';
  if (s === 'APPROVED') return 'COMPLETED';
  return s || 'PENDING_ADMIN_APPROVAL';
}

function findOilRowById_(reqId) {
  var rows = getAllRows_(FLEDX_SHEETS.OIL_CHANGE);
  var target = String(reqId || '').trim();
  for (var i = 0; i < rows.length; i++) {
    var id = String(rows[i].Request_ID || rows[i].RequestID || '').trim();
    if (id === target) return rows[i];
  }
  return null;
}

function enrichOilChangeRow_(raw) {
  var riders = getAllRows_(FLEDX_SHEETS.RIDERS);
  var bikes = getAllRows_(FLEDX_SHEETS.BIKES);
  var mechs = getAllRows_(FLEDX_SHEETS.MECHANICS);

  var reqId = String(raw.Request_ID || raw.RequestID || '').trim();
  var riderId = String(raw.Rider_ID || raw.RiderID || '').trim();
  var bikeId = String(raw.Bike_ID || raw.BikeID || '').trim();
  var wf = mapLegacyOilStatus_(raw.Workflow_Status || raw.RequestStatus);
  var mechId = String(raw.Mechanic_ID || '').trim().toUpperCase();

  var rider = riders.filter(function (r) { return String(r.RiderID).toUpperCase() === riderId.toUpperCase(); })[0] || {};
  var bike = bikes.filter(function (b) { return String(b.BikeID).toUpperCase() === bikeId.toUpperCase(); })[0] || {};
  var mech = mechId ? (mechs.filter(function (m) { return String(m.MechanicID).toUpperCase() === mechId; })[0] || {}) : {};

  var submittedKm = Number(raw.Submitted_Current_KM !== undefined && raw.Submitted_Current_KM !== '' ? raw.Submitted_Current_KM : (raw.SubmittedKM || 0));
  var lastApprovedKm = Number(raw.Last_Approved_Service_KM !== undefined && raw.Last_Approved_Service_KM !== '' ? raw.Last_Approved_Service_KM : (raw.PreviousServiceKM || 0));
  var diffKm = Number(raw.KM_Difference !== undefined && raw.KM_Difference !== '' ? raw.KM_Difference : Math.max(0, submittedKm - lastApprovedKm));
  var oilLimitRaw = Number(raw.Oil_Interval_Limit_KM || 1500);
  var oilLimitKm = (isFinite(oilLimitRaw) && oilLimitRaw > 0) ? Math.round(oilLimitRaw) : 1500;
  var actualKmVal = raw.Actual_Service_KM !== undefined && raw.Actual_Service_KM !== '' ? Number(raw.Actual_Service_KM) : '';
  var nextBaseKm = (actualKmVal !== '' && Number(actualKmVal) > 0) ? Number(actualKmVal) : submittedKm;
  var nextOilChangeKm = nextBaseKm + oilLimitKm;
  var invoiceFileId = String(raw.Invoice_Drive_File_ID || raw.InvoiceDriveFileID || '');

  return {
    Request_ID: reqId,
    RequestID: reqId,
    Rider_ID: riderId,
    RiderID: riderId,
    Rider_Name: String(raw.Rider_Name || raw.RiderName || rider.FullName || riderId),
    RiderName: String(raw.Rider_Name || raw.RiderName || rider.FullName || riderId),
    Bike_ID: bikeId,
    BikeID: bikeId,
    Registration_Number: String(raw.Registration_Number || raw.RegistrationNumber || bike.RegistrationNumber || ''),
    RegistrationNumber: String(raw.Registration_Number || raw.RegistrationNumber || bike.RegistrationNumber || ''),
    Submitted_Current_KM: submittedKm,
    SubmittedKM: submittedKm,
    Last_Approved_Service_KM: lastApprovedKm,
    PreviousServiceKM: lastApprovedKm,
    KM_Difference: diffKm,
    DrivenKM: diffKm,
    Oil_Interval_Limit_KM: oilLimitKm,
    Next_Oil_Change_KM: nextOilChangeKm,
    NextServiceKM: nextOilChangeKm,
    Request_Date: String(raw.Request_Date || ''),
    Request_Time: String(raw.Request_Time || ''),
    RequestDate: String(raw.Request_Date ? (raw.Request_Date + ' ' + (raw.Request_Time || '')) : (raw.RequestDate || '')),
    Admin_Status: String(raw.Admin_Status || (wf === 'PENDING_ADMIN_APPROVAL' ? 'PENDING' : (wf === 'REJECTED' ? 'REJECTED' : 'APPROVED'))),
    Admin_ID: String(raw.Admin_ID || raw.ApprovedBy || ''),
    Admin_Approval_Date: String(raw.Admin_Approval_Date || raw.ApprovalDate || ''),
    Rejection_Reason: String(raw.Rejection_Reason || ''),
    Mechanic_ID: mechId,
    Mechanic_Name: String(raw.Mechanic_Name || mech.FullName || ''),
    Mechanic_Assigned_Date: String(raw.Mechanic_Assigned_Date || ''),
    Service_Start_Time: String(raw.Service_Start_Time || ''),
    Actual_Service_KM: raw.Actual_Service_KM !== undefined && raw.Actual_Service_KM !== '' ? Number(raw.Actual_Service_KM) : '',
    Service_Completion_Date: String(raw.Service_Completion_Date || ''),
    Oil_Type: String(raw.Oil_Type || ''),
    Oil_Quantity: String(raw.Oil_Quantity || ''),
    Service_Remarks: String(raw.Service_Remarks || ''),
    Invoice_Drive_File_ID: invoiceFileId,
    InvoiceDriveFileID: invoiceFileId,
    Final_Admin_Status: String(raw.Final_Admin_Status || (wf === 'COMPLETED' ? 'APPROVED' : (wf === 'RETURNED_FOR_CORRECTION' ? 'REJECTED' : 'PENDING'))),
    Final_Admin_ID: String(raw.Final_Admin_ID || ''),
    Final_Approval_Date: String(raw.Final_Approval_Date || ''),
    Final_Rejection_Reason: String(raw.Final_Rejection_Reason || ''),
    Updated_At: String(raw.Updated_At || ''),
    Workflow_Status: wf,
    RequestStatus: wf,
    InvoiceNumber: String(raw.Invoice_Number || raw.InvoiceNumber || ''),
    Invoice_Number: String(raw.Invoice_Number || raw.InvoiceNumber || ''),
    Invoice_ID: String(raw.Invoice_ID || ''),
    Parts_Total_AED: Number(raw.Parts_Total_AED || 0),
    Labour_Charge_AED: Number(raw.Labour_Charge_AED || 0),
    Additional_Charges_AED: Number(raw.Additional_Charges_AED || 0),
    Discount_AED: Number(raw.Discount_AED || 0),
    Grand_Total_AED: Number(raw.Grand_Total_AED || 0),
    PartUsage: getAllRows_(FLEDX_SHEETS.OIL_CHANGE_PART_USAGE).filter(function (u) {
      return String(u.Request_ID || '').trim() === reqId;
    }),
    InvoiceRecord: getAllRows_(FLEDX_SHEETS.OIL_CHANGE_INVOICES).filter(function (inv) {
      return String(inv.Request_ID || '').trim() === reqId;
    })[0] || null,
    OtherPartRequests: getAllRows_(FLEDX_SHEETS.OTHER_PART_REQUESTS).filter(function (op) {
      return String(op.Request_ID || '').trim() === reqId;
    }),
    RiderFullName: rider.FullName || raw.Rider_Name || riderId,
    RiderMobile: rider.Mobile || '',
    RiderProject: rider.Project || '',
    RiderLocation: rider.WorkLocation || '',
    RiderPhotoFileID: rider.ProfilePhotoFileID || '',
    BikeBrand: bike.BikeBrand || '',
    BikeModel: bike.BikeModel || '',
    BikeOwner: bike.BikeOwner || '',
    BikeLocation: bike.WorkLocation || '',
    BikeRegistration: bike.RegistrationNumber || raw.Registration_Number || '',
    MechanicName: mech.FullName || raw.Mechanic_Name || '',
    MechanicMobile: mech.Mobile || '',
    MechanicWorkshop: mech.Workshop || ''
  };
}

function resolveLatestBaseline_(bikeId, registrationNumber, currentBikeKm) {
  var targetPlate = normalizePlate_(registrationNumber);
  var candidates = [];

  var baselineRows = getAllRows_(FLEDX_SHEETS.OIL_BASELINE_KM);
  for (var i = 0; i < baselineRows.length; i++) {
    var entry = baselineRows[i];
    var matches = (targetPlate && normalizePlate_(entry.RegistrationNumber) === targetPlate) || (bikeId && entry.BikeID === bikeId);
    if (!matches) continue;
    var dStr = String(entry.ServiceDate || entry.CreatedAt || todayDubai_()).slice(0, 10);
    candidates.push({
      km: Number(entry.OldKM || 0),
      dateOnly: dStr,
      timestamp: String(entry.CreatedAt || dStr + ' 00:00:00'),
      source: 'BASELINE_SHEET',
      notes: String(entry.Notes || '')
    });
  }

  var oilRows = getAllRows_(FLEDX_SHEETS.OIL_CHANGE);
  for (var j = 0; j < oilRows.length; j++) {
    var row = oilRows[j];
    var wf = mapLegacyOilStatus_(row.Workflow_Status || row.RequestStatus);
    if (wf !== 'COMPLETED') continue; // Strictly ONLY final-verified COMPLETED records
    var rowPlate = normalizePlate_(row.Registration_Number || row.RegistrationNumber);
    var matchesOil = (targetPlate && rowPlate === targetPlate) || (bikeId && String(row.Bike_ID || row.BikeID) === bikeId);
    if (!matchesOil) continue;
    var verifiedKm = Number(row.Actual_Service_KM || row.Submitted_Current_KM || row.SubmittedKM || 0);
    var tsStr = String(row.Final_Approval_Date || row.Service_Completion_Date || row.ApprovalDate || nowDubai_());
    candidates.push({
      km: verifiedKm,
      dateOnly: tsStr.slice(0, 10),
      timestamp: tsStr,
      source: 'APPROVED_OIL',
      notes: 'Verified service ' + (row.Request_ID || row.RequestID)
    });
  }

  if (candidates.length === 0) {
    return { km: Number(currentBikeKm || 0), date: todayDubai_(), source: 'BIKE_DEFAULT', notes: 'Bike default odometer' };
  }

  candidates.sort(function (a, b) {
    if (a.dateOnly !== b.dateOnly) return b.dateOnly.localeCompare(a.dateOnly);
    if (a.timestamp !== b.timestamp) return b.timestamp.localeCompare(a.timestamp);
    return b.km - a.km;
  });

  var latest = candidates[0];
  return { km: latest.km, date: latest.dateOnly, source: latest.source, notes: latest.notes };
}

function computeOilThresholds_(bikeId, registrationNumber, currentBikeKm) {
  var settings = getSettingsMap_();
  var allowDuplicate = String(settings.ALLOW_DUPLICATE_OIL_REQUESTS || 'FALSE').toUpperCase() === 'TRUE';
  var baseline = resolveLatestBaseline_(bikeId, registrationNumber, currentBikeKm);
  var targetPlate = normalizePlate_(registrationNumber);

  var oilRows = getAllRows_(FLEDX_SHEETS.OIL_CHANGE).filter(function (r) {
    var rBikeId = String(r.Bike_ID || r.BikeID || '');
    var rPlate = normalizePlate_(r.Registration_Number || r.RegistrationNumber);
    return rBikeId === bikeId || (targetPlate && rPlate === targetPlate);
  });

  var activeRow = null;
  for (var i = oilRows.length - 1; i >= 0; i--) {
    var wf = mapLegacyOilStatus_(oilRows[i].Workflow_Status || oilRows[i].RequestStatus);
    if (ACTIVE_OIL_STATUSES_[wf]) {
      activeRow = oilRows[i];
      break;
    }
  }

  var oilIntervalRaw = Number(settings.OIL_SERVICE_INTERVAL || 1500);
  var oilIntervalKm = (isFinite(oilIntervalRaw) && oilIntervalRaw > 0) ? Math.round(oilIntervalRaw) : 1500;
  return {
    lastApprovedKm: baseline.km,
    lastApprovedDate: baseline.date,
    baselineSource: baseline.source,
    baselineNotes: baseline.notes,
    oilIntervalKm: oilIntervalKm,
    allowDuplicateRequests: allowDuplicate,
    hasActiveRequest: Boolean(activeRow),
    hasPendingRequest: Boolean(activeRow),
    activeRequest: activeRow ? enrichOilChangeRow_(activeRow) : null,
    currency: settings.CURRENCY || 'AED'
  };
}

function handleGetOilChangeStatus_(payload) {
  var ctx = requireRiderSession_(payload);
  var bike = getActiveBikeForRider_(ctx.rider.RiderID);
  if (!bike) {
    return jsonOk_('No active bike assigned.', { hasBike: false, rider: sanitizeRider_(ctx.rider) });
  }
  var rules = computeOilThresholds_(bike.BikeID, bike.RegistrationNumber, bike.CurrentKM);
  // Hide Old KM before the rider submits a request to Admin
  var riderRules = {
    oilIntervalKm: rules.oilIntervalKm,
    allowDuplicateRequests: rules.allowDuplicateRequests,
    hasActiveRequest: rules.hasActiveRequest,
    hasPendingRequest: rules.hasPendingRequest,
    activeRequest: rules.activeRequest,
    currency: rules.currency
  };
  return jsonOk_('Oil change status loaded.', {
    hasBike: true,
    rider: sanitizeRider_(ctx.rider),
    bike: bike,
    rules: riderRules
  });
}

function handleSubmitOilChangeRequest_(payload) {
  var ctx = requireRiderSession_(payload);
  var rawKm = payload.Submitted_Current_KM !== undefined ? payload.Submitted_Current_KM : payload.SubmittedKM;
  var submittedKm = Number(rawKm);
  if (rawKm === '' || rawKm === undefined || rawKm === null || isNaN(submittedKm) || submittedKm < 0) {
    return jsonErr_('Please enter a valid numeric current KM.');
  }

  return withLock_(function () {
    var bike = getActiveBikeForRider_(ctx.rider.RiderID);
    if (!bike) {
      return jsonErr_('No active bike assigned to your account.');
    }
    if (payload.BikeID && String(payload.BikeID).trim().toUpperCase() !== String(bike.BikeID).toUpperCase()) {
      return jsonErr_('FORBIDDEN: You can only request an oil change for your currently assigned bike.');
    }
    var rules = computeOilThresholds_(bike.BikeID, bike.RegistrationNumber, bike.CurrentKM);
    if (rules.hasActiveRequest && !rules.allowDuplicateRequests) {
      return jsonErr_('An active oil change request already exists for this bike.');
    }
    if (submittedKm < rules.lastApprovedKm) {
      return jsonErr_('Current KM appears lower than the last verified service reading. Please check your odometer and try again.');
    }

    var delta = submittedKm - rules.lastApprovedKm;
    var oilLimitKm = Number(rules.oilIntervalKm || 1500) || 1500;
    var nextOilChangeKm = submittedKm + oilLimitKm;
    var now = nowDubai_();
    var reqDate = now.slice(0, 10);
    var reqTime = now.slice(11, 19);
    var reqId = generateId_('OIL');

    appendRowObj_(FLEDX_SHEETS.OIL_CHANGE, {
      Request_ID: reqId,
      Rider_ID: ctx.rider.RiderID,
      Bike_ID: bike.BikeID,
      Submitted_Current_KM: submittedKm,
      Last_Approved_Service_KM: rules.lastApprovedKm,
      KM_Difference: delta,
      Oil_Interval_Limit_KM: oilLimitKm,
      Next_Oil_Change_KM: nextOilChangeKm,
      NextServiceKM: nextOilChangeKm,
      Request_Date: reqDate,
      Request_Time: reqTime,
      Admin_Status: 'PENDING',
      Admin_ID: '',
      Admin_Approval_Date: '',
      Rejection_Reason: '',
      Mechanic_ID: '',
      Mechanic_Assigned_Date: '',
      Service_Start_Time: '',
      Actual_Service_KM: '',
      Service_Completion_Date: '',
      Oil_Type: '',
      Oil_Quantity: '',
      Service_Remarks: '',
      Invoice_Drive_File_ID: '',
      Final_Admin_Status: 'PENDING',
      Final_Admin_ID: '',
      Final_Approval_Date: '',
      Final_Rejection_Reason: '',
      Updated_At: now,
      Workflow_Status: 'PENDING_ADMIN_APPROVAL',
      Rider_Name: ctx.rider.FullName,
      Registration_Number: bike.RegistrationNumber,
      Mechanic_Name: '',
      Invoice_Number: ''
    });

    createNotification_('ADMIN', 'New Oil Change Request', ctx.rider.FullName + ' (' + ctx.rider.RiderID + ') requested oil change for ' + bike.RegistrationNumber + ' at ' + submittedKm + ' KM.', 'ADMIN_OIL_REQUEST');
    logActivity_('RIDER', ctx.rider.RiderID, 'OIL_CHANGE_REQUEST', 'Submitted ' + reqId + ' at ' + submittedKm + ' KM (PENDING_ADMIN_APPROVAL).');
    return jsonOk_('Oil change approval request sent to Admin.', {
      Request_ID: reqId,
      Workflow_Status: 'PENDING_ADMIN_APPROVAL'
    });
  });
}

function handleGetMyOilChangeRequests_(payload) {
  var ctx = requireRiderSession_(payload);
  var riderUpper = String(ctx.rider.RiderID).toUpperCase();
  var rows = getAllRows_(FLEDX_SHEETS.OIL_CHANGE)
    .filter(function (r) {
      return String(r.Rider_ID || r.RiderID || '').toUpperCase() === riderUpper;
    })
    .map(enrichOilChangeRow_)
    .reverse();
  return jsonOk_('Oil change requests loaded.', rows);
}

function handleGetMechanicOilRequests_(payload) {
  var ctx = requireOilJobMechanicSession_(payload);
  var mechId = String(ctx.mechanic.MechanicID).toUpperCase();
  var rows = getAllRows_(FLEDX_SHEETS.OIL_CHANGE)
    .filter(function (r) {
      var wf = mapLegacyOilStatus_(r.Workflow_Status || r.RequestStatus);
      if (wf === 'PENDING_ADMIN_APPROVAL' || wf === 'REJECTED') return false;
      return String(r.Mechanic_ID || '').trim().toUpperCase() === mechId;
    })
    .map(function (r) {
      return sanitizeOilChangeForMechanic_(enrichOilChangeRow_(r));
    })
    .reverse();
  return jsonOk_('Assigned oil change jobs loaded.', rows);
}

function handleMechanicAcceptOilJob_(payload) {
  var ctx = requireOilJobMechanicSession_(payload);
  var mechId = String(ctx.mechanic.MechanicID).toUpperCase();
  return withLock_(function () {
    var oilRow = findOilRowById_(payload.Request_ID || payload.RequestID);
    if (!oilRow) return jsonErr_('Oil change request not found.');
    var wf = mapLegacyOilStatus_(oilRow.Workflow_Status || oilRow.RequestStatus);
    if (wf !== 'APPROVED_WAITING_MECHANIC') {
      return jsonErr_('Job cannot be accepted in status ' + wf + '.');
    }
    var existingMech = String(oilRow.Mechanic_ID || '').trim().toUpperCase();
    if (existingMech !== mechId) {
      return jsonErr_('FORBIDDEN: Only the assigned mechanic can accept this oil change job.');
    }
    var now = nowDubai_();
    var reqId = oilRow.Request_ID || oilRow.RequestID;
    updateRowObj_(FLEDX_SHEETS.OIL_CHANGE, oilRow._rowIndex, {
      Mechanic_ID: mechId,
      Mechanic_Name: ctx.mechanic.FullName || mechId,
      Mechanic_Assigned_Date: String(oilRow.Mechanic_Assigned_Date || now),
      Workflow_Status: 'MECHANIC_ACCEPTED',
      Updated_At: now
    });
    upsertOilMechanicAssignment_({
      requestId: reqId,
      bikeId: oilRow.Bike_ID || oilRow.BikeID || '',
      registrationNumber: oilRow.Registration_Number || oilRow.RegistrationNumber || '',
      riderId: oilRow.Rider_ID || oilRow.RiderID || '',
      mechId: mechId,
      mechName: ctx.mechanic.FullName || mechId,
      assignedBy: oilRow.Admin_ID || 'ADMIN',
      assignmentStatus: 'ACCEPTED'
    });
    createNotification_(String(oilRow.Rider_ID || oilRow.RiderID), 'Mechanic Accepted Oil Service', 'Mechanic ' + ctx.mechanic.FullName + ' accepted your oil change request (' + reqId + ').', 'OIL_MECHANIC_ACCEPTED');
    logActivity_(ctx.session.type, mechId, 'OIL_ACCEPT_JOB', 'Accepted oil job ' + reqId);
    return jsonOk_('Oil change job accepted.', sanitizeOilChangeForMechanic_(enrichOilChangeRow_(findOilRowById_(reqId))));
  });
}

function handleMechanicStartOilService_(payload) {
  var ctx = requireOilJobMechanicSession_(payload);
  var mechId = String(ctx.mechanic.MechanicID).toUpperCase();
  return withLock_(function () {
    var oilRow = findOilRowById_(payload.Request_ID || payload.RequestID);
    if (!oilRow) return jsonErr_('Oil change request not found.');
    if (String(oilRow.Mechanic_ID || '').trim().toUpperCase() !== mechId) {
      return jsonErr_('FORBIDDEN: Only the assigned mechanic can start this service.');
    }
    var wf = mapLegacyOilStatus_(oilRow.Workflow_Status || oilRow.RequestStatus);
    if (wf !== 'MECHANIC_ACCEPTED' && wf !== 'RETURNED_FOR_CORRECTION') {
      return jsonErr_('Service cannot be started from status ' + wf + '.');
    }
    var now = nowDubai_();
    var reqId = oilRow.Request_ID || oilRow.RequestID;
    updateRowObj_(FLEDX_SHEETS.OIL_CHANGE, oilRow._rowIndex, {
      Service_Start_Time: String(oilRow.Service_Start_Time || now),
      Workflow_Status: 'SERVICE_IN_PROGRESS',
      Updated_At: now
    });
    upsertOilMechanicAssignment_({
      requestId: reqId,
      bikeId: oilRow.Bike_ID || oilRow.BikeID || '',
      registrationNumber: oilRow.Registration_Number || oilRow.RegistrationNumber || '',
      riderId: oilRow.Rider_ID || oilRow.RiderID || '',
      mechId: mechId,
      mechName: ctx.mechanic.FullName || mechId,
      assignedBy: oilRow.Admin_ID || 'ADMIN',
      assignmentStatus: 'IN_PROGRESS'
    });
    createNotification_(String(oilRow.Rider_ID || oilRow.RiderID), 'Oil Change Service Started', 'Mechanic ' + ctx.mechanic.FullName + ' started oil service.', 'OIL_SERVICE_STARTED');
    logActivity_(ctx.session.type, mechId, 'OIL_START_SERVICE', 'Started oil service ' + reqId);
    return jsonOk_('Oil service started.', sanitizeOilChangeForMechanic_(enrichOilChangeRow_(findOilRowById_(reqId))));
  });
}

function handleMechanicCompleteOilService_(payload) {
  var ctx = requireOilJobMechanicSession_(payload);
  var mechId = String(ctx.mechanic.MechanicID).toUpperCase();
  return withLock_(function () {
    var oilRow = findOilRowById_(payload.Request_ID || payload.RequestID);
    if (!oilRow) return jsonErr_('Oil change request not found.');
    if (String(oilRow.Mechanic_ID || '').trim().toUpperCase() !== mechId) {
      return jsonErr_('FORBIDDEN: Only the assigned mechanic can complete this service.');
    }
    var wf = mapLegacyOilStatus_(oilRow.Workflow_Status || oilRow.RequestStatus);
    if (wf !== 'SERVICE_IN_PROGRESS' && wf !== 'RETURNED_FOR_CORRECTION') {
      return jsonErr_('Service must be started before completion (current: ' + wf + ').');
    }

    var rawActual = payload.Actual_Service_KM !== undefined ? payload.Actual_Service_KM : payload.ActualServiceKM;
    var actualKm = Number(rawActual);
    var lastApprovedKm = Number(oilRow.Last_Approved_Service_KM || oilRow.PreviousServiceKM || 0);
    if (rawActual === '' || rawActual === undefined || isNaN(actualKm) || actualKm <= 0) {
      return jsonErr_('Actual Service KM is required.');
    }
    if (actualKm < lastApprovedKm) {
      return jsonErr_('Actual Service KM (' + actualKm + ') cannot be lower than Last Approved Service KM (' + lastApprovedKm + ').');
    }

    var completionDate = String(payload.Service_Completion_Date || payload.ServiceCompletionDate || todayDubai_()).slice(0, 10);
    var oilType = String(payload.Oil_Type || payload.OilType || '').trim();
    var oilQty = String(payload.Oil_Quantity || payload.OilQuantity || '').trim();
    var remarks = String(payload.Service_Remarks || payload.ServiceRemarks || '').trim();
    if (!oilType) return jsonErr_('Oil type/grade is required.');
    if (!remarks) return jsonErr_('Service remarks are required.');

    var rawPartsUsed = Array.isArray(payload.PartsUsed)
      ? payload.PartsUsed
      : (Array.isArray(payload.Parts_Used) ? payload.Parts_Used : []);
    var labourCharge = Math.max(0, roundAed_(payload.Labour_Charge_AED !== undefined ? payload.Labour_Charge_AED : payload.LabourChargeAED));
    var additionalCharges = Math.max(0, roundAed_(payload.Additional_Charges_AED !== undefined ? payload.Additional_Charges_AED : payload.AdditionalChargesAED));
    var discountAmount = Math.max(0, roundAed_(payload.Discount_AED !== undefined ? payload.Discount_AED : payload.DiscountAED));

    var reqId = String(oilRow.Request_ID || oilRow.RequestID);
    var allParts = getAllRows_(FLEDX_SHEETS.OIL_CHANGE_PARTS);
    var existingUsage = getAllRows_(FLEDX_SHEETS.OIL_CHANGE_PART_USAGE).filter(function (u) {
      return String(u.Request_ID || '').trim() === reqId;
    });

    var newUsageRows = [];
    var partsTotalAed = 0;
    for (var pi = 0; pi < rawPartsUsed.length; pi++) {
      var item = rawPartsUsed[pi] || {};
      var pId = String(item.Part_ID || item.PartID || '').trim();
      var qty = Number(item.Quantity !== undefined ? item.Quantity : 0);
      if (!pId || isNaN(qty) || qty <= 0) continue;

      var catPart = null;
      for (var ci = 0; ci < allParts.length; ci++) {
        if (String(allParts[ci].Part_ID).trim() === pId) {
          catPart = allParts[ci];
          break;
        }
      }
      if (!catPart) return jsonErr_('Invalid part selected (' + pId + '). Only Admin-approved official parts may be billed.');
      var wasSnapshotted = existingUsage.some(function (u) { return String(u.Part_ID) === pId; });
      if (String(catPart.Active_Status || '').toUpperCase() !== 'ACTIVE' && !wasSnapshotted) {
        return jsonErr_('Part "' + catPart.Part_Name + '" (' + pId + ') is inactive in the official catalogue.');
      }
      var unitPrice = roundAed_(catPart.Unit_Price_AED);
      var lineTotal = roundAed_(qty * unitPrice);
      partsTotalAed = roundAed_(partsTotalAed + lineTotal);

      newUsageRows.push({
        Usage_ID: generateId_('USG'),
        Request_ID: reqId,
        Invoice_ID: '',
        Bike_ID: String(oilRow.Bike_ID || oilRow.BikeID),
        Rider_ID: String(oilRow.Rider_ID || oilRow.RiderID),
        Mechanic_ID: mechId,
        Part_ID: String(catPart.Part_ID),
        Part_Name_Snapshot: String(catPart.Part_Name),
        Category_Snapshot: String(catPart.Category || 'General'),
        Quantity: qty,
        Unit_Price_Snapshot_AED: unitPrice,
        Line_Total_AED: lineTotal,
        Is_Approved_Item: 'PENDING',
        Created_At: nowDubai_()
      });
    }

    var grandTotalAed = roundAed_(Math.max(0, partsTotalAed + labourCharge + additionalCharges - discountAmount));

    var invoiceFileId = String(oilRow.Invoice_Drive_File_ID || oilRow.InvoiceDriveFileID || '');
    if (payload.InvoiceBase64 && payload.InvoiceMimeType) {
      var cleanB64 = String(payload.InvoiceBase64);
      if (cleanB64.indexOf(',') !== -1) cleanB64 = cleanB64.split(',')[1];
      invoiceFileId = savePrivateDriveFile_(
        PROP_KEYS.OIL_CHANGE_INVOICES_FOLDER_ID || PROP_KEYS.INVOICES_FOLDER_ID,
        String(oilRow.Bike_ID || oilRow.BikeID || 'BIKE'),
        reqId + '_INVOICE_' + (payload.InvoiceFileName || 'receipt.jpg'),
        String(payload.InvoiceMimeType),
        cleanB64
      );
    }
    if (!invoiceFileId) {
      return jsonErr_('Invoice or receipt upload is required.');
    }

    var now = nowDubai_();
    var invoiceNo = String(oilRow.Invoice_Number || oilRow.InvoiceNumber || ('INV-' + Utilities.formatDate(new Date(), 'Asia/Dubai', 'yyyyMMdd') + '-' + Math.floor(1000 + Math.random() * 9000)));
    var existingInv = findRowObj_(FLEDX_SHEETS.OIL_CHANGE_INVOICES, 'Request_ID', reqId);
    var invoiceId = String((existingInv && existingInv.Invoice_ID) || oilRow.Invoice_ID || generateId_('INV'));

    var snapshotArr = newUsageRows.map(function (u) {
      u.Invoice_ID = invoiceId;
      appendRowObj_(FLEDX_SHEETS.OIL_CHANGE_PART_USAGE, u);
      return {
        Part_ID: u.Part_ID,
        Part_Name_Snapshot: u.Part_Name_Snapshot,
        Category_Snapshot: u.Category_Snapshot,
        Quantity: u.Quantity,
        Unit_Price_Snapshot_AED: u.Unit_Price_Snapshot_AED,
        Line_Total_AED: u.Line_Total_AED
      };
    });

    var oilLimitCompleteRaw = Number(oilRow.Oil_Interval_Limit_KM || getSettingsMap_().OIL_SERVICE_INTERVAL || 1500);
    var oilLimitCompleteKm = (isFinite(oilLimitCompleteRaw) && oilLimitCompleteRaw > 0) ? Math.round(oilLimitCompleteRaw) : 1500;
    var nextOilCompleteKm = actualKm + oilLimitCompleteKm;

    if (existingInv) {
      updateRowObj_(FLEDX_SHEETS.OIL_CHANGE_INVOICES, existingInv._rowIndex, {
        Invoice_Number: invoiceNo,
        Mechanic_ID: mechId,
        Mechanic_Name: ctx.mechanic.FullName || mechId,
        Service_Date: completionDate,
        Actual_Service_KM: actualKm,
        Oil_Interval_Limit_KM: oilLimitCompleteKm,
        Next_Oil_Change_KM: nextOilCompleteKm,
        Parts_Total_AED: partsTotalAed,
        Labour_Charge_AED: labourCharge,
        Additional_Charges_AED: additionalCharges,
        Discount_AED: discountAmount,
        Grand_Total_AED: grandTotalAed,
        Parts_Snapshot_JSON: JSON.stringify(snapshotArr),
        Invoice_Status: 'PENDING_ADMIN_VERIFICATION',
        Drive_File_ID: invoiceFileId,
        Remarks: remarks,
        Updated_At: now
      });
    } else {
      appendRowObj_(FLEDX_SHEETS.OIL_CHANGE_INVOICES, {
        Invoice_ID: invoiceId,
        Invoice_Number: invoiceNo,
        Request_ID: reqId,
        Rider_ID: String(oilRow.Rider_ID || oilRow.RiderID),
        Rider_Name: String(oilRow.Rider_Name || oilRow.RiderID),
        Bike_ID: String(oilRow.Bike_ID || oilRow.BikeID),
        Registration_Number: String(oilRow.Registration_Number || oilRow.RegistrationNumber || ''),
        Mechanic_ID: mechId,
        Mechanic_Name: ctx.mechanic.FullName || mechId,
        Service_Date: completionDate,
        Actual_Service_KM: actualKm,
        Oil_Interval_Limit_KM: oilLimitCompleteKm,
        Next_Oil_Change_KM: nextOilCompleteKm,
        Parts_Total_AED: partsTotalAed,
        Labour_Charge_AED: labourCharge,
        Additional_Charges_AED: additionalCharges,
        Discount_AED: discountAmount,
        Grand_Total_AED: grandTotalAed,
        Parts_Snapshot_JSON: JSON.stringify(snapshotArr),
        Invoice_Status: 'PENDING_ADMIN_VERIFICATION',
        Drive_File_ID: invoiceFileId,
        Verified_By: '',
        Verified_At: '',
        Remarks: remarks,
        Created_At: now,
        Updated_At: now
      });
    }

    updateRowObj_(FLEDX_SHEETS.OIL_CHANGE, oilRow._rowIndex, {
      Actual_Service_KM: actualKm,
      Oil_Interval_Limit_KM: oilLimitCompleteKm,
      Next_Oil_Change_KM: nextOilCompleteKm,
      NextServiceKM: nextOilCompleteKm,
      Service_Completion_Date: completionDate,
      Oil_Type: oilType,
      Oil_Quantity: oilQty,
      Service_Remarks: remarks,
      Invoice_Drive_File_ID: invoiceFileId,
      Invoice_ID: invoiceId,
      Invoice_Number: invoiceNo,
      Parts_Total_AED: partsTotalAed,
      Labour_Charge_AED: labourCharge,
      Additional_Charges_AED: additionalCharges,
      Discount_AED: discountAmount,
      Grand_Total_AED: grandTotalAed,
      Final_Admin_Status: 'PENDING',
      Final_Rejection_Reason: '',
      Workflow_Status: 'COMPLETED_PENDING_ADMIN_VERIFICATION',
      Updated_At: now
    });
    upsertOilMechanicAssignment_({
      requestId: reqId,
      bikeId: oilRow.Bike_ID || oilRow.BikeID || '',
      registrationNumber: oilRow.Registration_Number || oilRow.RegistrationNumber || '',
      riderId: oilRow.Rider_ID || oilRow.RiderID || '',
      mechId: mechId,
      mechName: ctx.mechanic.FullName || mechId,
      assignedBy: oilRow.Admin_ID || 'ADMIN',
      assignmentStatus: 'PENDING_VERIFICATION'
    });

    createNotification_(String(oilRow.Rider_ID || oilRow.RiderID), 'Oil Service Completed — Pending Admin Verification', 'Mechanic ' + ctx.mechanic.FullName + ' completed service at ' + actualKm + ' KM (Total: ' + grandTotalAed + ' AED). Waiting for final Admin verification.', 'OIL_PENDING_FINAL_VERIFICATION');
    logActivity_(ctx.session.type, mechId, 'OIL_COMPLETE_SERVICE', 'Completed service ' + reqId + ' at ' + actualKm + ' KM · Grand Total ' + grandTotalAed + ' AED.');
    return jsonOk_('Service completion and itemized invoice (' + grandTotalAed + ' AED) sent for Final Admin Verification.', sanitizeOilChangeForMechanic_(enrichOilChangeRow_(findOilRowById_(reqId))));
  });
}


/****************************************
 * MODULE: Parts.gs
 ****************************************/

/**
 * FLEDX DELIVERY SERVICE — Parts Catalogue, Rider Part/Repair Requests,
 * Mechanic Unlisted Part Requests, Itemized Invoices & Reports (Apps Script)
 */

function roundAed_(val) {
  var n = Number(val || 0);
  if (isNaN(n)) return 0;
  return Math.round(n * 100) / 100;
}

function anySession_(payload) {
  var tok = payload && payload.token;
  return getSession_(tok);
}

function normalizeBikeBrandKey_(raw) {
  var s = String(raw || '').trim().toLowerCase().replace(/\s+/g, ' ');
  if (!s || s === 'all' || s === 'all bikes' || s === 'all_bikes' || s === 'universal') return 'ALL_BIKES';
  if (s === 'sanya' || s === 'saniya') return 'saniya';
  if (
    s === 'honda 150' ||
    s === 'honda150' ||
    s === 'honda 150 unicorn' ||
    s === 'honda unicorn 150' ||
    s === 'honda unicorn' ||
    s === 'unicorn 150'
  ) {
    return 'honda 150';
  }
  return s;
}

function formatCanonicalBikeBrand_(raw) {
  var s = String(raw || '').trim();
  var key = normalizeBikeBrandKey_(s);
  if (key === 'ALL_BIKES') return 'All Bikes';
  if (key === 'saniya') return 'Saniya';
  if (key === 'honda 150') return 'Honda 150';
  return s;
}

function doesPartMatchBikeBrand_(part, targetBrand, allowUniversal) {
  var targetKey = normalizeBikeBrandKey_(targetBrand);
  if (!targetBrand || targetKey === 'ALL_BIKES') return false;
  var partKey = normalizeBikeBrandKey_(part.Bike_Brand || part.BikeBrand || part.Compatibility || '');
  if (partKey === 'ALL_BIKES') return allowUniversal !== false;
  return partKey === targetKey;
}

function stripPartPricesForRider_(row) {
  var out = {};
  var blocked = {
    Unit_Price_AED: true,
    UnitPriceAED: true,
    Approved_Official_Price_AED: true,
    Approved_Price_AED: true,
    Proposed_Price_AED: true
  };
  for (var k in row) {
    if (Object.prototype.hasOwnProperty.call(row, k) && !blocked[k]) {
      out[k] = row[k];
    }
  }
  return out;
}

function handleGetPartsCatalogue_(payload) {
  var sess = anySession_(payload);
  if (!sess) return jsonErr_('UNAUTHORIZED: Please log in to view parts catalogue.');
  var parts = getAllRows_(FLEDX_SHEETS.OIL_CHANGE_PARTS);
  if (sess.type === 'ADMIN') {
    var history = getAllRows_(FLEDX_SHEETS.PARTS_PRICE_HISTORY);
    return jsonOk_('Official parts catalogue loaded.', {
      parts: parts.reverse(),
      priceHistory: history.reverse()
    });
  }
  var active = parts.filter(function (p) {
    return String(p.Active_Status || '').toUpperCase() === 'ACTIVE';
  });
  var assignedBikeBrand = '';
  if (sess.type === 'RIDER') {
    var riderBike = getActiveBikeForRider_(String(sess.subjectId));
    assignedBikeBrand = riderBike ? String(riderBike.BikeBrand || '').trim() : '';
    active = assignedBikeBrand
      ? active
          .filter(function (p) { return doesPartMatchBikeBrand_(p, assignedBikeBrand, false); })
          .map(stripPartPricesForRider_)
      : [];
  } else if (payload && payload.Bike_Brand) {
    var reqBrand = String(payload.Bike_Brand || '').trim();
    if (reqBrand && normalizeBikeBrandKey_(reqBrand) !== 'ALL_BIKES') {
      active = active.filter(function (p) { return doesPartMatchBikeBrand_(p, reqBrand, true); });
    }
  }
  return jsonOk_('Approved parts catalogue loaded.', {
    parts: active,
    priceHistory: [],
    assignedBikeBrand: assignedBikeBrand
  });
}

function handleGetPartsPriceHistory_(payload) {
  requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN', 'VIEWER']);
  var partId = String(payload.Part_ID || payload.PartID || '').trim();
  var rows = getAllRows_(FLEDX_SHEETS.PARTS_PRICE_HISTORY).filter(function (h) {
    return !partId || String(h.Part_ID) === partId;
  });
  return jsonOk_('Parts price history loaded.', rows.reverse());
}

function handleAdminSavePart_(payload) {
  var ctx = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  return withLock_(function () {
    var partId = String(payload.Part_ID || payload.PartID || '').trim();
    var partName = String(payload.Part_Name || payload.PartName || '').trim();
    var partCode = String(payload.Part_Code || payload.PartCode || '').trim().toUpperCase();
    var category = String(payload.Category || 'General').trim();
    var bikeBrand = formatCanonicalBikeBrand_(payload.Bike_Brand || payload.BikeBrand || payload.Compatibility || 'All Bikes');
    var description = String(payload.Description || '').trim();
    var rawPrice = payload.Unit_Price_AED !== undefined ? payload.Unit_Price_AED : payload.UnitPriceAED;
    var unitPrice = roundAed_(rawPrice);
    var activeStatus = String(payload.Active_Status || 'ACTIVE').trim().toUpperCase() === 'INACTIVE' ? 'INACTIVE' : 'ACTIVE';
    var reason = String(payload.Reason || payload.PriceChangeReason || '').trim();

    if (!partName) return jsonErr_('Part Name is required.');
    if (rawPrice === undefined || rawPrice === null || rawPrice === '' || isNaN(Number(rawPrice)) || unitPrice < 0) {
      return jsonErr_('Valid official price in AED (>= 0) is required.');
    }

    var adminId = String(ctx.admin.AdminEmail || ctx.admin.AdminID);
    var ts = nowDubai_();

    if (partId) {
      var existing = findRowObj_(FLEDX_SHEETS.OIL_CHANGE_PARTS, 'Part_ID', partId);
      if (!existing) return jsonErr_('Part ' + partId + ' not found.');
      var prevPrice = roundAed_(existing.Unit_Price_AED);
      updateRowObj_(FLEDX_SHEETS.OIL_CHANGE_PARTS, existing._rowIndex, {
        Part_Name: partName,
        Part_Code: partCode,
        Category: category,
        Bike_Brand: bikeBrand,
        Description: description,
        Unit_Price_AED: unitPrice,
        Active_Status: activeStatus,
        Updated_By: adminId,
        Updated_At: ts
      });
      if (prevPrice !== unitPrice) {
        appendRowObj_(FLEDX_SHEETS.PARTS_PRICE_HISTORY, {
          History_ID: generateId_('PPH'),
          Part_ID: partId,
          Part_Name: partName,
          Previous_Price_AED: prevPrice,
          New_Price_AED: unitPrice,
          Reason: reason || 'Admin official price update',
          Changed_By: adminId,
          Changed_At: ts
        });
      }
      logActivity_('ADMIN', ctx.admin.AdminID, 'UPDATE_PART', 'Updated part ' + partId + ' (' + partName + ' · ' + bikeBrand + ' · ' + unitPrice + ' AED)');
      return jsonOk_('Part ' + partName + ' updated (' + unitPrice + ' AED). Historical invoices remain unchanged.', findRowObj_(FLEDX_SHEETS.OIL_CHANGE_PARTS, 'Part_ID', partId));
    }

    var newId = generateId_('PRT');
    var rec = {
      Part_ID: newId,
      Part_Name: partName,
      Part_Code: partCode,
      Category: category,
      Bike_Brand: bikeBrand,
      Description: description,
      Unit_Price_AED: unitPrice,
      Active_Status: activeStatus,
      Created_By: adminId,
      Created_At: ts,
      Updated_By: adminId,
      Updated_At: ts
    };
    appendRowObj_(FLEDX_SHEETS.OIL_CHANGE_PARTS, rec);
    appendRowObj_(FLEDX_SHEETS.PARTS_PRICE_HISTORY, {
      History_ID: generateId_('PPH'),
      Part_ID: newId,
      Part_Name: partName,
      Previous_Price_AED: 0,
      New_Price_AED: unitPrice,
      Reason: reason || 'Initial official catalogue price',
      Changed_By: adminId,
      Changed_At: ts
    });
    logActivity_('ADMIN', ctx.admin.AdminID, 'CREATE_PART', 'Added official part ' + newId + ' (' + partName + ' · ' + bikeBrand + ' · ' + unitPrice + ' AED)');
    return jsonOk_('Official part "' + partName + '" added at ' + unitPrice + ' AED.', rec);
  });
}

function handleAdminTogglePartStatus_(payload) {
  var ctx = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  return withLock_(function () {
    var partId = String(payload.Part_ID || payload.PartID || '').trim();
    var part = findRowObj_(FLEDX_SHEETS.OIL_CHANGE_PARTS, 'Part_ID', partId);
    if (!part) return jsonErr_('Part not found.');
    var nextStatus = payload.Active_Status !== undefined
      ? (String(payload.Active_Status).toUpperCase() === 'ACTIVE' ? 'ACTIVE' : 'INACTIVE')
      : (String(part.Active_Status).toUpperCase() === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE');
    updateRowObj_(FLEDX_SHEETS.OIL_CHANGE_PARTS, part._rowIndex, {
      Active_Status: nextStatus,
      Updated_By: String(ctx.admin.AdminEmail || ctx.admin.AdminID),
      Updated_At: nowDubai_()
    });
    logActivity_('ADMIN', ctx.admin.AdminID, 'TOGGLE_PART_STATUS', 'Part ' + partId + ' -> ' + nextStatus);
    return jsonOk_('Part "' + part.Part_Name + '" is now ' + nextStatus + '.', findRowObj_(FLEDX_SHEETS.OIL_CHANGE_PARTS, 'Part_ID', partId));
  });
}

function handleRiderSubmitPartRequest_(payload) {
  var ctx = requireRiderSession_(payload);
  return withLock_(function () {
    var riderId = String(ctx.rider.RiderID);
    var bike = getActiveBikeForRider_(riderId);
    if (!bike) return jsonErr_('No active bike assigned to your account. Only riders with an assigned bike can submit part requests.');

    var requestType = String(payload.Request_Type || 'CATALOGUE_PART').trim().toUpperCase() === 'NEW_PART_PROPOSAL'
      ? 'NEW_PART_PROPOSAL'
      : 'CATALOGUE_PART';
    var problemDescription = String(payload.Problem_Description || payload.Description || '').trim();
    if (!problemDescription) return jsonErr_('Problem description is required.');

    var bikeBrand = formatCanonicalBikeBrand_(bike.BikeBrand || '');
    var requestedItems = [];

    if (requestType === 'CATALOGUE_PART') {
      var rawMulti = payload.Selected_Parts && payload.Selected_Parts.length ? payload.Selected_Parts : [];
      var idList = [];
      var i;
      if (rawMulti.length > 0) {
        for (i = 0; i < rawMulti.length; i++) {
          var item = rawMulti[i] || {};
          var pId = String(item.Part_ID || item.PartID || '').trim();
          if (pId) idList.push({ partId: pId, qty: Math.max(1, Math.min(50, Math.round(Number(item.Quantity || 1)))) });
        }
      } else {
        var singleId = String(payload.Catalogue_Part_ID || payload.Part_ID || '').trim();
        if (singleId) idList.push({ partId: singleId, qty: Math.max(1, Math.min(50, Math.round(Number(payload.Quantity || 1)))) });
      }
      if (idList.length === 0) return jsonErr_('Please select or add at least one part from your bike parts list.');

      for (i = 0; i < idList.length; i++) {
        var catPart = findRowObj_(FLEDX_SHEETS.OIL_CHANGE_PARTS, 'Part_ID', idList[i].partId);
        if (!catPart || String(catPart.Active_Status || '').toUpperCase() !== 'ACTIVE') {
          return jsonErr_('Please select active parts from your bike catalogue.');
        }
        if (bike.BikeBrand && !doesPartMatchBikeBrand_(catPart, bike.BikeBrand, false)) {
          return jsonErr_('Selected part "' + catPart.Part_Name + '" is not compatible with your assigned bike (' + bike.BikeBrand + ').');
        }
        requestedItems.push({
          cataloguePartId: idList[i].partId,
          proposedPartName: String(catPart.Part_Name),
          proposedCategory: String(catPart.Category || 'General'),
          quantity: idList[i].qty
        });
      }
    } else {
      var proposedPartName = String(payload.Proposed_Part_Name || '').trim();
      var proposedCategory = String(payload.Proposed_Category || payload.Category || 'General').trim();
      if (!proposedPartName) return jsonErr_('Proposed part name is required for a new part request.');
      requestedItems.push({
        cataloguePartId: '',
        proposedPartName: proposedPartName,
        proposedCategory: proposedCategory,
        quantity: Math.max(1, Math.min(50, Math.round(Number(payload.Quantity || 1))))
      });
    }

    var photoFileId = '';
    if (payload.PhotoBase64 && payload.PhotoMimeType) {
      var cleanB64 = String(payload.PhotoBase64);
      if (cleanB64.indexOf(',') !== -1) cleanB64 = cleanB64.split(',')[1];
      photoFileId = savePrivateDriveFile_(
        PROP_KEYS.PARTS_REQUEST_PHOTOS_FOLDER_ID,
        riderId,
        riderId + '_PART_' + (payload.PhotoFileName || 'part_request.jpg'),
        String(payload.PhotoMimeType),
        cleanB64
      );
    }

    var ts = nowDubai_();
    var createdRecords = [];
    var names = [];
    for (var idx = 0; idx < requestedItems.length; idx++) {
      var reqItem = requestedItems[idx];
      var partReqId = generateId_('PREQ');
      var descWithQty = reqItem.quantity > 1 ? '[Qty: ' + reqItem.quantity + '] ' + problemDescription : problemDescription;
      var rec = {
        Part_Req_ID: partReqId,
        Rider_ID: riderId,
        Rider_Name: String(ctx.rider.FullName || riderId),
        Bike_ID: String(bike.BikeID),
        Bike_Brand: bikeBrand,
        Registration_Number: String(bike.RegistrationNumber),
        Request_Type: requestType,
        Catalogue_Part_ID: reqItem.cataloguePartId,
        Proposed_Part_Name: reqItem.proposedPartName,
        Proposed_Category: reqItem.proposedCategory,
        Quantity: reqItem.quantity,
        Problem_Description: descWithQty,
        Photo_File_ID: photoFileId,
        Workflow_Status: 'PENDING_ADMIN_APPROVAL',
        Admin_ID: '',
        Admin_Decision_Date: '',
        Approved_Part_ID: '',
        Approved_Official_Price_AED: '',
        Rejection_Reason: '',
        Created_At: ts,
        Updated_At: ts
      };
      appendRowObj_(FLEDX_SHEETS.RIDER_PART_REQUESTS, rec);

      appendRowObj_(FLEDX_SHEETS.REPAIR_REQUESTS, {
        Repair_Req_ID: generateId_('RPR'),
        Rider_ID: riderId,
        Rider_Name: String(ctx.rider.FullName || riderId),
        Bike_ID: String(bike.BikeID),
        Bike_Brand: bikeBrand,
        Registration_Number: String(bike.RegistrationNumber),
        Category: reqItem.proposedCategory,
        Issue_Summary: requestType === 'NEW_PART_PROPOSAL'
          ? 'New Part Proposal: ' + reqItem.proposedPartName
          : 'Part Change (' + reqItem.quantity + 'x): ' + reqItem.proposedPartName,
        Description: descWithQty,
        Photo_File_ID: photoFileId,
        Part_Req_ID: partReqId,
        Workflow_Status: 'PENDING_ADMIN_APPROVAL',
        Admin_ID: '',
        Admin_Notes: '',
        Assigned_Mechanic_ID: '',
        Created_At: ts,
        Updated_At: ts
      });
      createdRecords.push(stripPartPricesForRider_(rec));
      names.push(reqItem.quantity > 1 ? reqItem.proposedPartName + ' x' + reqItem.quantity : reqItem.proposedPartName);
    }

    createNotification_('ADMIN', requestType === 'NEW_PART_PROPOSAL' ? 'New Part Proposal Pending Approval' : 'New Rider Part Request (' + requestedItems.length + ')', ctx.rider.FullName + ' (' + riderId + ') · ' + bike.RegistrationNumber + ' (' + bikeBrand + ') requested: ' + names.join(', ') + '.', 'PART_REQUEST_SUBMITTED');
    logActivity_('RIDER', riderId, 'SUBMIT_PART_REQUEST', requestType + ': ' + names.join(', '));
    return jsonOk_(
      requestType === 'NEW_PART_PROPOSAL'
        ? 'New part added and sent for Admin approval.'
        : requestedItems.length + ' part request(s) submitted for Admin approval.',
      createdRecords.length === 1 ? createdRecords[0] : createdRecords
    );
  });
}

function handleRiderSubmitRepairRequest_(payload) {
  var ctx = requireRiderSession_(payload);
  return withLock_(function () {
    var riderId = String(ctx.rider.RiderID);
    var bike = getActiveBikeForRider_(riderId);
    if (!bike) return jsonErr_('No active bike assigned to your account.');
    var category = String(payload.Category || 'General Repair').trim();
    var summary = String(payload.Issue_Summary || payload.IssueSummary || '').trim();
    var description = String(payload.Description || '').trim();
    if (!summary || !description) return jsonErr_('Issue summary and description are required.');

    var photoFileId = '';
    if (payload.PhotoBase64 && payload.PhotoMimeType) {
      var cleanB64 = String(payload.PhotoBase64);
      if (cleanB64.indexOf(',') !== -1) cleanB64 = cleanB64.split(',')[1];
      photoFileId = savePrivateDriveFile_(
        PROP_KEYS.REPAIR_REQUEST_PHOTOS_FOLDER_ID,
        riderId,
        riderId + '_REPAIR_' + (payload.PhotoFileName || 'repair.jpg'),
        String(payload.PhotoMimeType),
        cleanB64
      );
    }

    var ts = nowDubai_();
    var repairReqId = generateId_('RPR');
    var rec = {
      Repair_Req_ID: repairReqId,
      Rider_ID: riderId,
      Rider_Name: String(ctx.rider.FullName || riderId),
      Bike_ID: String(bike.BikeID),
      Registration_Number: String(bike.RegistrationNumber),
      Category: category,
      Issue_Summary: summary,
      Description: description,
      Photo_File_ID: photoFileId,
      Part_Req_ID: '',
      Workflow_Status: 'PENDING_ADMIN_APPROVAL',
      Admin_ID: '',
      Admin_Notes: '',
      Assigned_Mechanic_ID: '',
      Created_At: ts,
      Updated_At: ts
    };
    appendRowObj_(FLEDX_SHEETS.REPAIR_REQUESTS, rec);
    createNotification_('ADMIN', 'New Repair Request', ctx.rider.FullName + ' (' + riderId + ') · ' + bike.RegistrationNumber + ': ' + summary, 'REPAIR_REQUEST_SUBMITTED');
    logActivity_('RIDER', riderId, 'SUBMIT_REPAIR_REQUEST', repairReqId + ': ' + summary);
    return jsonOk_('Repair request submitted to Admin.', rec);
  });
}

function handleGetMyPartsAndRepairRequests_(payload) {
  var ctx = requireRiderSession_(payload);
  var riderUpper = String(ctx.rider.RiderID).toUpperCase();
  var bike = getActiveBikeForRider_(String(ctx.rider.RiderID));
  var bikeBrand = bike ? String(bike.BikeBrand || '').trim() : '';
  var partRequests = getAllRows_(FLEDX_SHEETS.RIDER_PART_REQUESTS).filter(function (r) {
    return String(r.Rider_ID || '').toUpperCase() === riderUpper;
  }).reverse().map(stripPartPricesForRider_);
  var repairRequests = getAllRows_(FLEDX_SHEETS.REPAIR_REQUESTS).filter(function (r) {
    return String(r.Rider_ID || '').toUpperCase() === riderUpper;
  }).reverse();
  var activeParts = bikeBrand
    ? getAllRows_(FLEDX_SHEETS.OIL_CHANGE_PARTS)
        .filter(function (p) {
          return String(p.Active_Status || '').toUpperCase() === 'ACTIVE' && doesPartMatchBikeBrand_(p, bikeBrand, false);
        })
        .map(stripPartPricesForRider_)
    : [];
  var approvedInvoices = getAllRows_(FLEDX_SHEETS.OIL_CHANGE_INVOICES).filter(function (inv) {
    return String(inv.Rider_ID || '').toUpperCase() === riderUpper && String(inv.Invoice_Status || '').toUpperCase() === 'APPROVED';
  }).reverse();
  return jsonOk_('Parts and repair requests loaded.', {
    partRequests: partRequests,
    repairRequests: repairRequests,
    catalogue: activeParts,
    assignedBikeBrand: bikeBrand,
    approvedInvoices: approvedInvoices
  });
}

function handleAdminGetPartsAndRepairRequests_(payload) {
  requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN', 'VIEWER']);
  return jsonOk_('Admin parts and repair requests loaded.', {
    partRequests: getAllRows_(FLEDX_SHEETS.RIDER_PART_REQUESTS).reverse(),
    repairRequests: getAllRows_(FLEDX_SHEETS.REPAIR_REQUESTS).reverse(),
    otherPartRequests: getAllRows_(FLEDX_SHEETS.OTHER_PART_REQUESTS).reverse()
  });
}

function handleAdminReviewRiderPartRequest_(payload) {
  var ctx = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  return withLock_(function () {
    var reqId = String(payload.Part_Req_ID || payload.PartReqID || '').trim();
    var decision = String(payload.Decision || '').trim().toUpperCase();
    if (['APPROVE', 'REJECT'].indexOf(decision) === -1) return jsonErr_('Decision must be APPROVE or REJECT.');

    var reqRow = findRowObj_(FLEDX_SHEETS.RIDER_PART_REQUESTS, 'Part_Req_ID', reqId);
    if (!reqRow) return jsonErr_('Rider part request not found.');
    if (String(reqRow.Workflow_Status) !== 'PENDING_ADMIN_APPROVAL') {
      return jsonErr_('Part request is already ' + reqRow.Workflow_Status + '.');
    }

    var ts = nowDubai_();
    var adminId = String(ctx.admin.AdminEmail || ctx.admin.AdminID);
    var linkedRepair = findRowObj_(FLEDX_SHEETS.REPAIR_REQUESTS, 'Part_Req_ID', reqId);

    if (decision === 'REJECT') {
      var reason = String(payload.Rejection_Reason || payload.RejectionReason || '').trim();
      if (!reason) return jsonErr_('Rejection reason is required.');
      updateRowObj_(FLEDX_SHEETS.RIDER_PART_REQUESTS, reqRow._rowIndex, {
        Workflow_Status: 'REJECTED',
        Admin_ID: adminId,
        Admin_Decision_Date: ts,
        Rejection_Reason: reason,
        Updated_At: ts
      });
      if (linkedRepair) {
        updateRowObj_(FLEDX_SHEETS.REPAIR_REQUESTS, linkedRepair._rowIndex, {
          Workflow_Status: 'REJECTED',
          Admin_ID: adminId,
          Admin_Notes: reason,
          Updated_At: ts
        });
      }
      createNotification_(String(reqRow.Rider_ID), 'Part Request Rejected', 'Your request for "' + reqRow.Proposed_Part_Name + '" (' + reqId + ') was rejected: ' + reason, 'PART_REQUEST_REJECTED');
      logActivity_('ADMIN', ctx.admin.AdminID, 'REJECT_PART_REQUEST', reqId + ': ' + reason);
      return jsonOk_('Part request rejected.', findRowObj_(FLEDX_SHEETS.RIDER_PART_REQUESTS, 'Part_Req_ID', reqId));
    }

    var approvedPartId = String(reqRow.Catalogue_Part_ID || '');
    var approvedPrice = 0;
    var officialName = String(payload.Official_Part_Name || reqRow.Proposed_Part_Name || '').trim();
    var officialCat = String(payload.Official_Category || reqRow.Proposed_Category || 'General').trim();

    if (String(reqRow.Request_Type) === 'NEW_PART_PROPOSAL') {
      var officialCode = String(payload.Part_Code || '').trim().toUpperCase();
      var rawPrice = payload.Official_Price_AED !== undefined ? payload.Official_Price_AED : payload.Unit_Price_AED;
      approvedPrice = roundAed_(rawPrice);
      if (!officialName) return jsonErr_('Official part name is required.');
      if (rawPrice === undefined || rawPrice === null || rawPrice === '' || isNaN(Number(rawPrice)) || approvedPrice < 0) {
        return jsonErr_('Admin must set an official price in AED (>= 0) when approving a new part proposal.');
      }
      approvedPartId = generateId_('PRT');
      var reqBike = reqRow.Bike_ID ? findRowObj_(FLEDX_SHEETS.BIKES, 'BikeID', String(reqRow.Bike_ID)) : null;
      var partBikeBrand = formatCanonicalBikeBrand_(payload.Bike_Brand || payload.BikeBrand || (reqBike && reqBike.BikeBrand) || 'All Bikes');
      appendRowObj_(FLEDX_SHEETS.OIL_CHANGE_PARTS, {
        Part_ID: approvedPartId,
        Part_Name: officialName,
        Part_Code: officialCode,
        Category: officialCat,
        Bike_Brand: partBikeBrand,
        Description: String(payload.Description || reqRow.Problem_Description || '').trim(),
        Unit_Price_AED: approvedPrice,
        Active_Status: 'ACTIVE',
        Created_By: adminId,
        Created_At: ts,
        Updated_By: adminId,
        Updated_At: ts
      });
      appendRowObj_(FLEDX_SHEETS.PARTS_PRICE_HISTORY, {
        History_ID: generateId_('PPH'),
        Part_ID: approvedPartId,
        Part_Name: officialName,
        Previous_Price_AED: 0,
        New_Price_AED: approvedPrice,
        Reason: 'Approved from rider new part proposal (' + reqId + ')',
        Changed_By: adminId,
        Changed_At: ts
      });
    } else {
      var catPart = findRowObj_(FLEDX_SHEETS.OIL_CHANGE_PARTS, 'Part_ID', approvedPartId);
      approvedPrice = catPart ? roundAed_(catPart.Unit_Price_AED) : 0;
    }

    updateRowObj_(FLEDX_SHEETS.RIDER_PART_REQUESTS, reqRow._rowIndex, {
      Proposed_Part_Name: officialName,
      Proposed_Category: officialCat,
      Workflow_Status: 'APPROVED',
      Admin_ID: adminId,
      Admin_Decision_Date: ts,
      Approved_Part_ID: approvedPartId,
      Approved_Official_Price_AED: approvedPrice,
      Rejection_Reason: '',
      Updated_At: ts
    });
    if (linkedRepair) {
      updateRowObj_(FLEDX_SHEETS.REPAIR_REQUESTS, linkedRepair._rowIndex, {
        Workflow_Status: 'APPROVED',
        Admin_ID: adminId,
        Admin_Notes: String(payload.Admin_Notes || ('Approved (' + approvedPartId + ' · ' + approvedPrice + ' AED)')).trim(),
        Updated_At: ts
      });
    }

    createNotification_(
      String(reqRow.Rider_ID),
      'Part Request Approved',
      String(reqRow.Request_Type) === 'NEW_PART_PROPOSAL'
        ? ('Your proposed part "' + officialName + '" was approved and added to the official catalogue.')
        : ('Your part replacement request (' + reqId + ') for "' + officialName + '" was approved by Admin.'),
      'PART_REQUEST_APPROVED'
    );
    logActivity_('ADMIN', ctx.admin.AdminID, 'APPROVE_PART_REQUEST', 'Approved ' + reqId + ' (' + approvedPartId + ' · ' + approvedPrice + ' AED)');
    return jsonOk_('Part request approved.', findRowObj_(FLEDX_SHEETS.RIDER_PART_REQUESTS, 'Part_Req_ID', reqId));
  });
}

function handleAdminReviewRepairRequest_(payload) {
  var ctx = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  return withLock_(function () {
    var repairReqId = String(payload.Repair_Req_ID || payload.RepairReqID || '').trim();
    var nextStatus = String(payload.Workflow_Status || payload.Status || '').trim().toUpperCase();
    if (['APPROVED', 'IN_PROGRESS', 'COMPLETED', 'REJECTED'].indexOf(nextStatus) === -1) {
      return jsonErr_('Invalid repair request status.');
    }
    var rec = findRowObj_(FLEDX_SHEETS.REPAIR_REQUESTS, 'Repair_Req_ID', repairReqId);
    if (!rec) return jsonErr_('Repair request not found.');
    var notes = String(payload.Admin_Notes || payload.AdminNotes || '').trim();
    if (nextStatus === 'REJECTED' && !notes) return jsonErr_('Rejection reason/notes are required.');

    var upd = {
      Workflow_Status: nextStatus,
      Admin_ID: String(ctx.admin.AdminEmail || ctx.admin.AdminID),
      Updated_At: nowDubai_()
    };
    if (notes) upd.Admin_Notes = notes;
    if (payload.Assigned_Mechanic_ID !== undefined) {
      upd.Assigned_Mechanic_ID = String(payload.Assigned_Mechanic_ID || '').trim().toUpperCase();
    }
    updateRowObj_(FLEDX_SHEETS.REPAIR_REQUESTS, rec._rowIndex, upd);
    createNotification_(
      String(rec.Rider_ID),
      'Repair Request ' + nextStatus.replace(/_/g, ' '),
      'Your repair request (' + repairReqId + ': ' + rec.Issue_Summary + ') status is now ' + nextStatus + (notes ? (' — ' + notes) : '.'),
      'REPAIR_' + nextStatus
    );
    logActivity_('ADMIN', ctx.admin.AdminID, 'REVIEW_REPAIR_REQUEST', repairReqId + ' -> ' + nextStatus);
    return jsonOk_('Repair request updated to ' + nextStatus + '.', findRowObj_(FLEDX_SHEETS.REPAIR_REQUESTS, 'Repair_Req_ID', repairReqId));
  });
}

function handleMechanicSubmitOtherPartRequest_(payload) {
  var ctx = requireOilJobMechanicSession_(payload);
  var mechId = String(ctx.mechanic.MechanicID).toUpperCase();
  return withLock_(function () {
    var oilRow = findOilRowById_(payload.Request_ID || payload.RequestID);
    if (!oilRow) return jsonErr_('Oil change job not found.');
    if (String(oilRow.Mechanic_ID || '').trim().toUpperCase() !== mechId) {
      return jsonErr_('FORBIDDEN: Only the assigned mechanic can request unlisted parts for this job.');
    }
    var proposedName = String(payload.Proposed_Part_Name || '').trim();
    var category = String(payload.Category || 'General').trim();
    var qty = Number(payload.Quantity !== undefined ? payload.Quantity : 1);
    var proposedPrice = payload.Proposed_Price_AED !== undefined && payload.Proposed_Price_AED !== ''
      ? roundAed_(payload.Proposed_Price_AED)
      : '';
    var justification = String(payload.Justification || '').trim();
    if (!proposedName) return jsonErr_('Proposed part name is required.');
    if (isNaN(qty) || qty <= 0) return jsonErr_('Quantity must be greater than 0.');
    if (!justification) return jsonErr_('Justification explaining why this unlisted part is needed is required.');

    var ts = nowDubai_();
    var opId = generateId_('OPR');
    var rec = {
      Other_Part_Req_ID: opId,
      Request_ID: String(oilRow.Request_ID || oilRow.RequestID),
      Mechanic_ID: mechId,
      Mechanic_Name: String(ctx.mechanic.FullName || mechId),
      Bike_ID: String(oilRow.Bike_ID || oilRow.BikeID),
      Rider_ID: String(oilRow.Rider_ID || oilRow.RiderID),
      Proposed_Part_Name: proposedName,
      Category: category,
      Quantity: qty,
      Proposed_Price_AED: proposedPrice,
      Justification: justification,
      Workflow_Status: 'PENDING_ADMIN_APPROVAL',
      Admin_ID: '',
      Approved_Part_ID: '',
      Approved_Price_AED: '',
      Rejection_Reason: '',
      Admin_Decision_Date: '',
      Created_At: ts,
      Updated_At: ts
    };
    appendRowObj_(FLEDX_SHEETS.OTHER_PART_REQUESTS, rec);
    createNotification_('ADMIN', 'Mechanic Unlisted Part Request', 'Mechanic ' + ctx.mechanic.FullName + ' (' + mechId + ') requested unlisted part "' + proposedName + '" (qty ' + qty + ') for ' + rec.Request_ID + '.', 'OTHER_PART_REQUEST');
    logActivity_(ctx.session.type, mechId, 'SUBMIT_OTHER_PART_REQUEST', opId + ' for ' + rec.Request_ID + ': ' + proposedName);
    return jsonOk_('Unlisted part request submitted for Admin approval.', rec);
  });
}

function handleAdminReviewOtherPartRequest_(payload) {
  var ctx = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  return withLock_(function () {
    var opId = String(payload.Other_Part_Req_ID || '').trim();
    var decision = String(payload.Decision || '').trim().toUpperCase();
    if (['APPROVE', 'REJECT'].indexOf(decision) === -1) return jsonErr_('Decision must be APPROVE or REJECT.');

    var row = findRowObj_(FLEDX_SHEETS.OTHER_PART_REQUESTS, 'Other_Part_Req_ID', opId);
    if (!row) return jsonErr_('Other part request not found.');
    if (String(row.Workflow_Status) !== 'PENDING_ADMIN_APPROVAL') {
      return jsonErr_('Request is already ' + row.Workflow_Status + '.');
    }

    var ts = nowDubai_();
    var adminId = String(ctx.admin.AdminEmail || ctx.admin.AdminID);
    if (decision === 'REJECT') {
      var reason = String(payload.Rejection_Reason || '').trim();
      if (!reason) return jsonErr_('Rejection reason is required.');
      updateRowObj_(FLEDX_SHEETS.OTHER_PART_REQUESTS, row._rowIndex, {
        Workflow_Status: 'REJECTED',
        Admin_ID: adminId,
        Rejection_Reason: reason,
        Admin_Decision_Date: ts,
        Updated_At: ts
      });
      createNotification_(String(row.Mechanic_ID).toUpperCase(), 'Unlisted Part Request Rejected', 'Request "' + row.Proposed_Part_Name + '" (' + opId + ') for ' + row.Request_ID + ' was rejected: ' + reason, 'OTHER_PART_REJECTED');
      logActivity_('ADMIN', ctx.admin.AdminID, 'REJECT_OTHER_PART', opId + ': ' + reason);
      return jsonOk_('Unlisted part request rejected.', findRowObj_(FLEDX_SHEETS.OTHER_PART_REQUESTS, 'Other_Part_Req_ID', opId));
    }

    var rawPrice = payload.Approved_Price_AED !== undefined ? payload.Approved_Price_AED : payload.Official_Price_AED;
    var approvedPrice = roundAed_(rawPrice);
    if (rawPrice === undefined || rawPrice === null || rawPrice === '' || isNaN(Number(rawPrice)) || approvedPrice < 0) {
      return jsonErr_('Approved official price in AED (>= 0) is required.');
    }
    var officialName = String(payload.Official_Part_Name || row.Proposed_Part_Name || '').trim();
    var officialCategory = String(payload.Official_Category || row.Category || 'General').trim();
    var addToCatalogue = String(payload.AddToCatalogue !== undefined ? payload.AddToCatalogue : 'TRUE').toUpperCase() !== 'FALSE';

    var approvedPartId = '';
    if (addToCatalogue) {
      approvedPartId = generateId_('PRT');
      var opBike = row.Bike_ID ? findRowObj_(FLEDX_SHEETS.BIKES, 'BikeID', String(row.Bike_ID)) : null;
      var opBikeBrand = formatCanonicalBikeBrand_(payload.Bike_Brand || payload.BikeBrand || (opBike && opBike.BikeBrand) || 'All Bikes');
      appendRowObj_(FLEDX_SHEETS.OIL_CHANGE_PARTS, {
        Part_ID: approvedPartId,
        Part_Name: officialName,
        Part_Code: String(payload.Part_Code || '').trim().toUpperCase(),
        Category: officialCategory,
        Bike_Brand: opBikeBrand,
        Description: String(row.Justification || '').trim(),
        Unit_Price_AED: approvedPrice,
        Active_Status: 'ACTIVE',
        Created_By: adminId,
        Created_At: ts,
        Updated_By: adminId,
        Updated_At: ts
      });
      appendRowObj_(FLEDX_SHEETS.PARTS_PRICE_HISTORY, {
        History_ID: generateId_('PPH'),
        Part_ID: approvedPartId,
        Part_Name: officialName,
        Previous_Price_AED: 0,
        New_Price_AED: approvedPrice,
        Reason: 'Approved from mechanic unlisted part request (' + opId + ')',
        Changed_By: adminId,
        Changed_At: ts
      });
    }

    updateRowObj_(FLEDX_SHEETS.OTHER_PART_REQUESTS, row._rowIndex, {
      Workflow_Status: 'APPROVED',
      Admin_ID: adminId,
      Approved_Part_ID: approvedPartId,
      Approved_Price_AED: approvedPrice,
      Admin_Decision_Date: ts,
      Updated_At: ts
    });
    createNotification_(String(row.Mechanic_ID).toUpperCase(), 'Unlisted Part Approved', '"' + officialName + '" approved at ' + approvedPrice + ' AED for ' + row.Request_ID + '.' + (addToCatalogue ? ' Now available in your official Parts Catalogue.' : ''), 'OTHER_PART_APPROVED');
    logActivity_('ADMIN', ctx.admin.AdminID, 'APPROVE_OTHER_PART', opId + ' approved at ' + approvedPrice + ' AED (' + (approvedPartId || 'one-off') + ')');
    return jsonOk_('Unlisted part "' + officialName + '" approved at ' + approvedPrice + ' AED.', findRowObj_(FLEDX_SHEETS.OTHER_PART_REQUESTS, 'Other_Part_Req_ID', opId));
  });
}

function handleGetOilChangeInvoices_(payload) {
  var sess = anySession_(payload);
  if (!sess) return jsonErr_('UNAUTHORIZED: Please log in.');
  var invoices = getAllRows_(FLEDX_SHEETS.OIL_CHANGE_INVOICES);
  if (sess.type === 'ADMIN') {
    return jsonOk_('Oil change invoices loaded.', invoices.reverse());
  }
  if (sess.type === 'RIDER') {
    var rid = String(sess.subjectId).toUpperCase();
    return jsonOk_('Approved oil change invoices loaded.', invoices.filter(function (inv) {
      return String(inv.Rider_ID || '').toUpperCase() === rid && String(inv.Invoice_Status || '').toUpperCase() === 'APPROVED';
    }).reverse());
  }
  if (sess.type === 'OIL_MECHANIC' || sess.type === 'MECHANIC') {
    var mid = String(sess.subjectId).toUpperCase();
    return jsonOk_('Mechanic oil change invoices loaded.', invoices.filter(function (inv) {
      return String(inv.Mechanic_ID || '').toUpperCase() === mid;
    }).reverse());
  }
  return jsonErr_('FORBIDDEN');
}

function handleGetAdminReports_(payload) {
  requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN', 'VIEWER']);
  var fromDate = String(payload.fromDate || '').trim();
  var toDate = String(payload.toDate || '').trim();
  var inRange = function (raw) {
    var d = String(raw || '').slice(0, 10);
    if (!d) return !fromDate && !toDate;
    if (fromDate && d < fromDate) return false;
    if (toDate && d > toDate) return false;
    return true;
  };

  var riders = getAllRows_(FLEDX_SHEETS.RIDERS).map(sanitizeRider_);
  var bikes = getAllRows_(FLEDX_SHEETS.BIKES);
  var handovers = getAllRows_(FLEDX_SHEETS.HANDOVER).filter(function (r) { return inRange(r.HandoverDate || r.CreatedAt); });
  var receivings = getAllRows_(FLEDX_SHEETS.RECEIVING).filter(function (r) { return inRange(r.ReceivingDate || r.CreatedAt); });
  var assignments = getAllRows_(FLEDX_SHEETS.LIVE_ASSIGNED_BIKES);
  var inspections = getAllRows_(FLEDX_SHEETS.BIKE_INSPECTIONS).filter(function (r) { return inRange(r.InspectionDate || r.CreatedAt); });
  var maintenance = getAllRows_(FLEDX_SHEETS.MAINTENANCE_HISTORY).filter(function (r) { return inRange(r.CreatedAt); });
  var penalties = getAllRows_(FLEDX_SHEETS.PENALTY_RECORDS).filter(function (r) { return inRange(r.CreatedAt); });
  var oilChanges = getAllRows_(FLEDX_SHEETS.OIL_CHANGE).filter(function (r) { return inRange(r.Request_Date || r.Updated_At); }).map(enrichOilChangeRow_);
  var oilInvoices = getAllRows_(FLEDX_SHEETS.OIL_CHANGE_INVOICES).filter(function (r) { return inRange(r.Service_Date || r.Created_At); });
  var partUsage = getAllRows_(FLEDX_SHEETS.OIL_CHANGE_PART_USAGE).filter(function (r) { return inRange(r.Created_At); });
  var repairReqs = getAllRows_(FLEDX_SHEETS.REPAIR_REQUESTS).filter(function (r) { return inRange(r.Created_At); });
  var riderPartReqs = getAllRows_(FLEDX_SHEETS.RIDER_PART_REQUESTS).filter(function (r) { return inRange(r.Created_At); });
  var mechanics = getAllRows_(FLEDX_SHEETS.MECHANICS).map(sanitizeMechanic_);

  var approvedInvoices = oilInvoices.filter(function (i) { return String(i.Invoice_Status || '').toUpperCase() === 'APPROVED'; });
  var totalRevenue = approvedInvoices.reduce(function (s, i) { return roundAed_(s + Number(i.Grand_Total_AED || 0)); }, 0);
  var totalPartsCost = approvedInvoices.reduce(function (s, i) { return roundAed_(s + Number(i.Parts_Total_AED || 0)); }, 0);
  var totalLabourCost = approvedInvoices.reduce(function (s, i) { return roundAed_(s + Number(i.Labour_Charge_AED || 0)); }, 0);

  return jsonOk_('Admin operational reports generated.', {
    dateRange: { fromDate: fromDate || null, toDate: toDate || null },
    summary: {
      totalRiders: riders.length,
      totalBikes: bikes.length,
      totalHandovers: handovers.length,
      totalReceivings: receivings.length,
      totalOilChanges: oilChanges.length,
      completedOilChanges: oilChanges.filter(function (o) { return o.Workflow_Status === 'COMPLETED'; }).length,
      verifiedPartsCostAED: totalPartsCost,
      verifiedLabourCostAED: totalLabourCost,
      verifiedGrandTotalAED: totalRevenue,
      totalRepairRequests: repairReqs.length,
      totalPartRequests: riderPartReqs.length
    },
    reports: {
      riders: riders,
      bikes: bikes,
      handovers: handovers.reverse(),
      receivings: receivings.reverse(),
      assignments: assignments.reverse(),
      inspections: inspections.reverse(),
      maintenance: maintenance.reverse(),
      penalties: penalties.reverse(),
      oilChanges: oilChanges.reverse(),
      oilInvoices: oilInvoices.reverse(),
      partUsage: partUsage.reverse(),
      repairRequests: repairReqs.reverse(),
      riderPartRequests: riderPartReqs.reverse(),
      mechanicPerformance: mechanics
    }
  });
}


/****************************************
 * MODULE: Mechanic.gs
 ****************************************/

/**
 * FLEDX DELIVERY SERVICE — Mechanic & Team Contacts Apps Script Module
 * Saves and queries all data in the single Central Google Spreadsheet with dedicated tabs:
 * - Mechanics
 * - Mechanic_Attendance
 * - Mechanic_Jobs
 * - Mechanic_Overtime
 * - Team_Contacts
 * - Emergency_Alerts
 */

function handleRegisterMechanic_(payload) {
  return withLock_(function () {
    var mechanicId = String(payload.MechanicID || '').trim().toUpperCase();
    var fullName = String(payload.FullName || '').trim();
    var mobile = String(payload.Mobile || '').trim();
    var pin = String(payload.PIN || '').trim();

    if (!mechanicId || !fullName || !mobile || !pin) {
      return jsonErr_('Mechanic ID, Full Name, Mobile, and PIN are required.');
    }
    if (findMechanicById_(mechanicId)) {
      return jsonErr_('Mechanic ID "' + mechanicId + '" is already registered.');
    }

    var ts = nowDubai_();
    appendRowObj_(FLEDX_SHEETS.MECHANICS, {
      MechanicID: mechanicId,
      FullName: fullName,
      Mobile: mobile,
      Email: String(payload.Email || '').trim(),
      Workshop: String(payload.Workshop || 'Main Workshop').trim(),
      Specialization: String(payload.Specialization || 'General Repair').trim(),
      Role: 'WORKSHOP_MECHANIC',
      PIN: '',
      PasswordHash: hashSecret_(pin),
      Status: 'PENDING',
      IsActive: 'FALSE',
      CreatedBy: 'SELF_REGISTER',
      LastLogin: '',
      ResetAt: '',
      CreatedAt: ts,
      UpdatedAt: ts
    });
    logActivity_('MECHANIC', mechanicId, 'REGISTER', 'Workshop mechanic registered (pending Admin approval): ' + fullName);
    return jsonOk_('Mechanic registered! Wait for Admin approval.', { MechanicID: mechanicId, Status: 'PENDING' });
  });
}

function handleLoginMechanic_(payload) {
  var mechanicId = String(payload.MechanicID || '').trim().toUpperCase();
  var pin = String(payload.PIN || '').trim();
  if (!mechanicId || !pin) return jsonErr_('Mechanic ID and PIN are required.');

  var mech = findMechanicById_(mechanicId);
  var validPass = mech && (verifySecret_(pin, mech.PasswordHash) || (mech.PIN && String(mech.PIN) === pin));
  if (!validPass) {
    return jsonErr_('Invalid Mechanic ID or PIN.');
  }
  var st = String(mech.Status || '').toUpperCase();
  if (st !== 'APPROVED' || String(mech.IsActive || 'TRUE').toUpperCase() === 'FALSE') {
    return jsonErr_('Mechanic account is not approved or active.');
  }

  updateRowObj_(FLEDX_SHEETS.MECHANICS, mech._rowIndex, { LastLogin: nowDubai_() });
  var session = createSession_('MECHANIC', String(mech.MechanicID).toUpperCase(), { fullName: mech.FullName });
  return jsonOk_('Mechanic login successful.', {
    token: session.token,
    expiresAt: session.expiresAt,
    mechanic: sanitizeMechanic_(mech)
  });
}

function handleLoginOilChangeMechanic_(payload) {
  var mechanicId = String(payload.MechanicID || '').trim().toUpperCase();
  var password = String(payload.Password || '');
  if (!mechanicId || !password) return jsonErr_('Mechanic ID and Password are required.');

  var mech = findMechanicById_(mechanicId);
  if (!mech || !verifySecret_(password, mech.PasswordHash)) {
    return jsonErr_('Invalid Mechanic ID or Password.');
  }
  if (String(mech.Role || '').toUpperCase() !== 'OIL_CHANGE_MECHANIC') {
    return jsonErr_('FORBIDDEN: This account is not an Oil Change Mechanic account.');
  }
  var st = String(mech.Status || '').toUpperCase();
  if (st !== 'APPROVED' || String(mech.IsActive || 'TRUE').toUpperCase() === 'FALSE') {
    return jsonErr_('Account is deactivated or inactive. Contact FLEDX Admin.');
  }
  updateRowObj_(FLEDX_SHEETS.MECHANICS, mech._rowIndex, { LastLogin: nowDubai_() });
  var session = createSession_('OIL_MECHANIC', String(mech.MechanicID).toUpperCase(), { fullName: mech.FullName });
  logActivity_('OIL_MECHANIC', mechanicId, 'OIL_MECHANIC_LOGIN', 'Oil Change Mechanic logged in.');
  return jsonOk_('Oil Change Mechanic login successful.', {
    token: session.token,
    expiresAt: session.expiresAt,
    mechanic: sanitizeMechanic_(mech)
  });
}

function handleValidateOilMechanicSession_(payload) {
  var ctx = requireOilMechanicSession_(payload);
  return jsonOk_('Session valid.', { mechanic: ctx.mechanic });
}

function handleLogoutOilMechanic_(payload) {
  if (payload && payload.token) revokeSession_(payload.token);
  return jsonOk_('Logged out successfully.', null);
}

function handleGetOilMechanicDashboard_(payload) {
  var ctx = requireOilMechanicSession_(payload);
  var mechId = String(ctx.mechanic.MechanicID).toUpperCase();
  var assignedJobs = getAllRows_(FLEDX_SHEETS.OIL_CHANGE)
    .filter(function (o) {
      return String(o.Mechanic_ID || '').trim().toUpperCase() === mechId;
    })
    .map(function (o) {
      return sanitizeOilChangeForMechanic_(enrichOilChangeRow_(o));
    })
    .reverse();

  var unreadNotifications = getAllRows_(FLEDX_SHEETS.NOTIFICATIONS)
    .filter(function (n) {
      return String(n.RiderID || '').toUpperCase() === mechId && String(n.IsRead || '').toUpperCase() !== 'TRUE';
    })
    .reverse();

  return jsonOk_('Oil Change Mechanic dashboard loaded.', {
    mechanic: ctx.mechanic,
    jobs: assignedJobs,
    counts: {
      newAssigned: assignedJobs.filter(function (j) { return j.Workflow_Status === 'APPROVED_WAITING_MECHANIC'; }).length,
      accepted: assignedJobs.filter(function (j) { return j.Workflow_Status === 'MECHANIC_ACCEPTED'; }).length,
      inProgress: assignedJobs.filter(function (j) { return j.Workflow_Status === 'SERVICE_IN_PROGRESS'; }).length,
      returned: assignedJobs.filter(function (j) { return j.Workflow_Status === 'RETURNED_FOR_CORRECTION'; }).length,
      completed: assignedJobs.filter(function (j) {
        return j.Workflow_Status === 'COMPLETED_PENDING_ADMIN_VERIFICATION' || j.Workflow_Status === 'COMPLETED';
      }).length
    },
    unreadNotifications: unreadNotifications.length,
    latestNotification: unreadNotifications[0] || null
  });
}

function handleGetMechanicDashboard_(payload) {
  var ctx = requireMechanicSession_(payload);
  var ss = getSpreadsheet_();
  var mechId = ctx.mechanic.MechanicID;
  var jobsSheet = ss.getSheetByName('Mechanic_Jobs');

  var jobs = jobsSheet ? jobsSheet.getDataRange().getValues() : [];
  var myJobs = [];
  for (var i = 1; i < jobs.length; i++) {
    if (String(jobs[i][1]).toUpperCase() === mechId) {
      myJobs.push({ Status: jobs[i][9] });
    }
  }

  return jsonOk_('Dashboard loaded.', {
    totalJobs: myJobs.length,
    assigned: myJobs.filter(function(j) { return j.Status === 'ASSIGNED'; }).length,
    inProgress: myJobs.filter(function(j) { return j.Status === 'IN_PROGRESS'; }).length,
    completed: myJobs.filter(function(j) { return j.Status === 'COMPLETED'; }).length
  });
}

function handleGetMechanicJobs_(payload) {
  var ctx = requireMechanicSession_(payload);
  var ss = getSpreadsheet_();
  var sheet = ss.getSheetByName('Mechanic_Jobs') || ss.insertSheet('Mechanic_Jobs');
  var data = sheet.getDataRange().getValues();
  var mechId = ctx.mechanic.MechanicID;
  var jobs = [];

  for (var i = 1; i < data.length; i++) {
    if (String(data[i][1]).toUpperCase() === mechId) {
      jobs.push({
        JobID: data[i][0],
        MechanicID: data[i][1],
        MechanicName: data[i][2],
        BikeID: data[i][3],
        RegistrationNumber: data[i][4],
        RiderID: data[i][5],
        RiderName: data[i][6],
        IssueSummary: data[i][7],
        AdminInstructions: data[i][8],
        Status: data[i][9],
        RepairNotes: data[i][10],
        PhotoFileIDs: data[i][11],
        LaborCost: data[i][12],
        PartsCost: data[i][13],
        OilCost: data[i][14],
        TotalInvoice: data[i][15],
        InvoiceNotes: data[i][16],
        AssignedDate: data[i][17],
        CompletedDate: data[i][18],
        CreatedAt: data[i][19]
      });
    }
  }
  return jsonOk_('Mechanic jobs loaded.', jobs);
}

function handleMechanicUpdateJob_(payload) {
  var ctx = requireMechanicSession_(payload);
  var ss = getSpreadsheet_();
  var sheet = ss.getSheetByName('Mechanic_Jobs') || ss.insertSheet('Mechanic_Jobs');
  var data = sheet.getDataRange().getValues();
  var jobId = String(payload.JobID || '').trim();

  for (var i = 1; i < data.length; i++) {
    if (String(data[i][0]) === jobId) {
      if (String(data[i][1]).toUpperCase() !== ctx.mechanic.MechanicID) {
        return jsonErr_('FORBIDDEN: This repair job belongs to another mechanic.');
      }
      var row = i + 1;
      if (payload.Status) sheet.getRange(row, 10).setValue(payload.Status);
      if (payload.RepairNotes !== undefined) sheet.getRange(row, 11).setValue(payload.RepairNotes);
      if (payload.LaborCost !== undefined) sheet.getRange(row, 13).setValue(payload.LaborCost);
      if (payload.PartsCost !== undefined) sheet.getRange(row, 14).setValue(payload.PartsCost);
      if (payload.OilCost !== undefined) sheet.getRange(row, 15).setValue(payload.OilCost);
      var total = (Number(payload.LaborCost || 0) + Number(payload.PartsCost || 0) + Number(payload.OilCost || 0));
      sheet.getRange(row, 16).setValue(total);
      if (payload.Status === 'COMPLETED') {
        sheet.getRange(row, 19).setValue(new Date().toISOString());
      }
      return jsonOk_('Job updated successfully.', { JobID: jobId, Status: payload.Status });
    }
  }
  return jsonErr_('Job order not found.');
}

function handleMechanicCheckIn_(payload) {
  var ctx = requireMechanicSession_(payload);
  var ss = getSpreadsheet_();
  var sheet = ss.getSheetByName('Mechanic_Attendance') || ss.insertSheet('Mechanic_Attendance');
  var mechId = ctx.mechanic.MechanicID;
  var mechName = String(ctx.mechanic.FullName || payload.MechanicName || 'Mechanic').trim();
  var today = new Date().toISOString().slice(0, 10);
  var nowTime = new Date().toLocaleTimeString();

  sheet.appendRow([
    'ATT-' + Date.now(),
    mechId,
    mechName,
    today,
    nowTime,
    '',
    '',
    '',
    0,
    'ON_DUTY',
    new Date().toISOString()
  ]);

  return jsonOk_('Clocked in successfully.', { MechanicID: mechId, Status: 'ON_DUTY' });
}

function handleMechanicCheckOut_(payload) {
  var ctx = requireMechanicSession_(payload);
  var ss = getSpreadsheet_();
  var sheet = ss.getSheetByName('Mechanic_Attendance') || ss.insertSheet('Mechanic_Attendance');
  var mechId = ctx.mechanic.MechanicID;
  var today = new Date().toISOString().slice(0, 10);
  var data = sheet.getDataRange().getValues();

  for (var i = data.length - 1; i >= 1; i--) {
    if (String(data[i][1]).toUpperCase() === mechId && String(data[i][3]).slice(0, 10) === today) {
      var row = i + 1;
      var nowTime = new Date().toLocaleTimeString();
      sheet.getRange(row, 6).setValue(nowTime);
      sheet.getRange(row, 9).setValue(8.0);
      sheet.getRange(row, 10).setValue('COMPLETED');
      return jsonOk_('Clocked out successfully.', { MechanicID: mechId, Status: 'COMPLETED' });
    }
  }
  return jsonErr_('No active check-in record found.');
}

function handleMechanicBreakToggle_(payload) {
  requireMechanicSession_(payload);
  return jsonOk_('Break status updated.', { Status: 'ON_BREAK' });
}

function handleMechanicRequestOvertime_(payload) {
  var ctx = requireMechanicSession_(payload);
  var ss = getSpreadsheet_();
  var sheet = ss.getSheetByName('Mechanic_Overtime') || ss.insertSheet('Mechanic_Overtime');
  var otId = 'OT-' + Date.now();
  sheet.appendRow([
    otId,
    ctx.mechanic.MechanicID,
    ctx.mechanic.FullName || '',
    payload.Date || new Date().toISOString().slice(0, 10),
    payload.StartTime || '',
    payload.EndTime || '',
    Number(payload.TotalHours || 2),
    payload.Reason || '',
    'PENDING',
    '',
    '',
    '',
    new Date().toISOString()
  ]);
  return jsonOk_('Overtime request submitted for admin approval.', { OvertimeID: otId });
}

function handleGetMechanicAttendance_(payload) {
  var ctx = requireMechanicSession_(payload);
  var ss = getSpreadsheet_();
  var sheet = ss.getSheetByName('Mechanic_Attendance');
  if (!sheet) return jsonOk_('Attendance loaded.', []);
  var data = sheet.getDataRange().getValues();
  var logs = [];
  for (var i = 1; i < data.length; i++) {
    if (String(data[i][1]).toUpperCase() === ctx.mechanic.MechanicID) {
      logs.push({
        AttendanceID: data[i][0],
        MechanicID: data[i][1],
        MechanicName: data[i][2],
        Date: data[i][3],
        CheckInTime: data[i][4],
        CheckOutTime: data[i][5],
        DutyHours: data[i][8],
        Status: data[i][9]
      });
    }
  }
  return jsonOk_('Attendance loaded.', logs);
}

function handleGetMechanicOvertime_(payload) {
  var ctx = requireMechanicSession_(payload);
  var ss = getSpreadsheet_();
  var sheet = ss.getSheetByName('Mechanic_Overtime');
  if (!sheet) return jsonOk_('Overtime loaded.', []);
  var data = sheet.getDataRange().getValues();
  var logs = [];
  for (var i = 1; i < data.length; i++) {
    if (String(data[i][1]).toUpperCase() === ctx.mechanic.MechanicID) {
      logs.push({
        OvertimeID: data[i][0],
        MechanicID: data[i][1],
        MechanicName: data[i][2],
        Date: data[i][3],
        StartTime: data[i][4],
        EndTime: data[i][5],
        TotalHours: data[i][6],
        Reason: data[i][7],
        ApprovalStatus: data[i][8],
        AdminRemarks: data[i][11]
      });
    }
  }
  return jsonOk_('Overtime loaded.', logs);
}

function handleAdminGetAllMechanics_(payload) {
  requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN', 'VIEWER']);
  var list = getAllRows_(FLEDX_SHEETS.MECHANICS).map(sanitizeMechanic_);
  return jsonOk_('Mechanics loaded.', list);
}

function handleAdminCreateMechanic_(payload) {
  var ctx = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  return withLock_(function () {
    var rawId = String(payload.MechanicID || '').trim().toUpperCase().replace(/\s+/g, '-');
    var fullName = String(payload.FullName || '').trim();
    var mobile = String(payload.Mobile || '').trim();
    var password = String(payload.Password || '');
    var role = String(payload.Role || 'OIL_CHANGE_MECHANIC').trim().toUpperCase();

    if (!fullName || !mobile) return jsonErr_('Full Name and Mobile are required.');
    if (password.length < 6) return jsonErr_('Password must be at least 6 characters.');
    if (['OIL_CHANGE_MECHANIC', 'WORKSHOP_MECHANIC'].indexOf(role) === -1) {
      return jsonErr_('Role must be OIL_CHANGE_MECHANIC or WORKSHOP_MECHANIC.');
    }

    var mechId = rawId || ('OMECH-' + Math.floor(100 + Math.random() * 900));
    if (findMechanicById_(mechId)) {
      return jsonErr_('Mechanic ID "' + mechId + '" already exists.');
    }

    var ts = nowDubai_();
    var rec = {
      MechanicID: mechId,
      FullName: fullName,
      Mobile: mobile,
      Email: String(payload.Email || '').trim(),
      Workshop: String(payload.Workshop || 'Oil Change Bay').trim(),
      Specialization: String(payload.Specialization || (role === 'OIL_CHANGE_MECHANIC' ? 'Engine Oil Service' : 'General Repair')).trim(),
      Role: role,
      PIN: '',
      PasswordHash: hashSecret_(password),
      Status: 'APPROVED',
      IsActive: 'TRUE',
      CreatedBy: ctx.admin.AdminEmail || ctx.admin.AdminID,
      LastLogin: '',
      ResetAt: '',
      CreatedAt: ts,
      UpdatedAt: ts
    };
    appendRowObj_(FLEDX_SHEETS.MECHANICS, rec);
    logActivity_('ADMIN', ctx.admin.AdminID, 'CREATE_MECHANIC', 'Created ' + role + ' account ' + mechId);
    return jsonOk_('Mechanic account created (' + mechId + ').', sanitizeMechanic_(rec));
  });
}

function handleAdminToggleMechanicStatus_(payload) {
  var ctx = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  return withLock_(function () {
    var mechId = String(payload.MechanicID || '').trim().toUpperCase();
    var mech = findMechanicById_(mechId);
    if (!mech) return jsonErr_('Mechanic not found.');
    var activate = payload.IsActive !== undefined
      ? String(payload.IsActive).toUpperCase() === 'TRUE'
      : String(mech.Status || '').toUpperCase() !== 'APPROVED';
    var nextStatus = activate ? 'APPROVED' : 'INACTIVE';
    updateRowObj_(FLEDX_SHEETS.MECHANICS, mech._rowIndex, {
      Status: nextStatus,
      IsActive: activate ? 'TRUE' : 'FALSE',
      UpdatedAt: nowDubai_()
    });
    if (!activate) purgeSubjectSessions_(mechId);
    createNotification_(mechId, 'Account ' + (activate ? 'Activated' : 'Deactivated'), activate ? 'Your FLEDX Mechanic account is now active.' : 'Your FLEDX Mechanic account was deactivated by Admin.', 'MECHANIC_' + nextStatus);
    logActivity_('ADMIN', ctx.admin.AdminID, 'TOGGLE_MECHANIC_STATUS', mechId + ' -> ' + nextStatus);
    return jsonOk_('Mechanic ' + mechId + (activate ? ' activated.' : ' deactivated.'), sanitizeMechanic_(findMechanicById_(mechId)));
  });
}

function handleAdminResetMechanicPassword_(payload) {
  var ctx = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  return withLock_(function () {
    var mechId = String(payload.MechanicID || '').trim().toUpperCase();
    var newPassword = String(payload.NewPassword || payload.Password || '');
    if (!mechId) return jsonErr_('MechanicID is required.');
    if (newPassword.length < 6) return jsonErr_('New password must be at least 6 characters.');
    var mech = findMechanicById_(mechId);
    if (!mech) return jsonErr_('Mechanic not found.');
    var ts = nowDubai_();
    updateRowObj_(FLEDX_SHEETS.MECHANICS, mech._rowIndex, {
      PasswordHash: hashSecret_(newPassword),
      PIN: '',
      ResetAt: ts,
      UpdatedAt: ts
    });
    purgeSubjectSessions_(mechId);
    createNotification_(mechId, 'Password Reset by Admin', 'Your FLEDX Mechanic password was reset by Admin.', 'MECHANIC_PASSWORD_RESET');
    logActivity_('ADMIN', ctx.admin.AdminID, 'RESET_MECHANIC_PASSWORD', 'Reset password for ' + mechId);
    return jsonOk_('Password reset for mechanic ' + mechId + '.', sanitizeMechanic_(findMechanicById_(mechId)));
  });
}

function handleAdminApproveMechanic_(payload) {
  var ctx = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  var mechId = String(payload.MechanicID || '').trim().toUpperCase();
  var status = String(payload.Status || 'APPROVED').trim().toUpperCase();
  if (['PENDING', 'APPROVED', 'REJECTED', 'SUSPENDED', 'INACTIVE'].indexOf(status) === -1) {
    return jsonErr_('Invalid mechanic status.');
  }
  var mech = findMechanicById_(mechId);
  if (!mech) return jsonErr_('Mechanic not found.');
  updateRowObj_(FLEDX_SHEETS.MECHANICS, mech._rowIndex, {
    Status: status,
    IsActive: status === 'APPROVED' ? 'TRUE' : 'FALSE',
    UpdatedAt: nowDubai_()
  });
  if (status !== 'APPROVED') purgeSubjectSessions_(mechId);
  logActivity_('ADMIN', ctx.admin.AdminID, 'APPROVE_MECHANIC', mechId + ' -> ' + status);
  return jsonOk_('Mechanic status updated.', sanitizeMechanic_(findMechanicById_(mechId)));
}

function handleAdminAssignMechanicJob_(payload) {
  requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  var ss = getSpreadsheet_();
  var sheet = ss.getSheetByName('Mechanic_Jobs') || ss.insertSheet('Mechanic_Jobs');
  var jobId = 'JOB-' + Date.now();
  sheet.appendRow([
    jobId,
    payload.MechanicID || '',
    payload.MechanicName || 'Assigned Mechanic',
    payload.BikeID || '',
    payload.RegistrationNumber || 'N/A',
    payload.RiderID || '',
    payload.RiderName || '',
    payload.IssueSummary || '',
    payload.AdminInstructions || '',
    'ASSIGNED',
    '',
    '',
    Number(payload.LaborCost || 0),
    Number(payload.PartsCost || 0),
    Number(payload.OilCost || 0),
    Number(payload.LaborCost || 0) + Number(payload.PartsCost || 0) + Number(payload.OilCost || 0),
    '',
    new Date().toISOString().slice(0, 10),
    '',
    new Date().toISOString()
  ]);
  return jsonOk_('Job assigned successfully.', { JobID: jobId });
}

function handleAdminGetMechanicAttendance_(payload) {
  requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN', 'VIEWER']);
  var ss = getSpreadsheet_();
  var sheet = ss.getSheetByName('Mechanic_Attendance');
  if (!sheet) return jsonOk_('Attendance loaded.', []);
  var data = sheet.getDataRange().getValues();
  var logs = [];
  for (var i = 1; i < data.length; i++) {
    logs.push({
      AttendanceID: data[i][0],
      MechanicID: data[i][1],
      MechanicName: data[i][2],
      Date: data[i][3],
      CheckInTime: data[i][4],
      CheckOutTime: data[i][5],
      DutyHours: data[i][8],
      Status: data[i][9]
    });
  }
  return jsonOk_('Attendance loaded.', logs);
}

function handleAdminGetMechanicOvertime_(payload) {
  requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN', 'VIEWER']);
  var ss = getSpreadsheet_();
  var sheet = ss.getSheetByName('Mechanic_Overtime');
  if (!sheet) return jsonOk_('Overtime loaded.', []);
  var data = sheet.getDataRange().getValues();
  var logs = [];
  for (var i = 1; i < data.length; i++) {
    logs.push({
      OvertimeID: data[i][0],
      MechanicID: data[i][1],
      MechanicName: data[i][2],
      Date: data[i][3],
      StartTime: data[i][4],
      EndTime: data[i][5],
      TotalHours: data[i][6],
      Reason: data[i][7],
      ApprovalStatus: data[i][8],
      AdminRemarks: data[i][11]
    });
  }
  return jsonOk_('Overtime loaded.', logs);
}

function handleAdminReviewMechanicOvertime_(payload) {
  requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  var ss = getSpreadsheet_();
  var sheet = ss.getSheetByName('Mechanic_Overtime');
  if (!sheet) return jsonErr_('Overtime tab not found.');
  var otId = String(payload.OvertimeID || '').trim();
  var decision = String(payload.Decision || 'APPROVED').toUpperCase();
  var remarks = String(payload.AdminRemarks || '').trim();
  var data = sheet.getDataRange().getValues();

  for (var i = 1; i < data.length; i++) {
    if (String(data[i][0]) === otId) {
      sheet.getRange(i + 1, 9).setValue(decision);
      sheet.getRange(i + 1, 10).setValue('admin@fledx.ae');
      sheet.getRange(i + 1, 11).setValue(new Date().toISOString());
      sheet.getRange(i + 1, 12).setValue(remarks);
      return jsonOk_('Overtime ' + decision.toLowerCase(), { OvertimeID: otId });
    }
  }
  return jsonErr_('Overtime record not found.');
}

function handleAdminGetMechanicJobs_(payload) {
  requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN', 'VIEWER']);
  var ss = getSpreadsheet_();
  var sheet = ss.getSheetByName('Mechanic_Jobs');
  if (!sheet) return jsonOk_('Mechanic jobs loaded.', []);
  var data = sheet.getDataRange().getValues();
  var jobs = [];
  for (var i = 1; i < data.length; i++) {
    jobs.push({
      JobID: data[i][0],
      MechanicID: data[i][1],
      MechanicName: data[i][2],
      BikeID: data[i][3],
      RegistrationNumber: data[i][4],
      RiderID: data[i][5],
      RiderName: data[i][6],
      IssueSummary: data[i][7],
      AdminInstructions: data[i][8],
      Status: data[i][9],
      RepairNotes: data[i][10],
      PhotoFileIDs: data[i][11],
      LaborCost: data[i][12],
      PartsCost: data[i][13],
      OilCost: data[i][14],
      TotalInvoice: data[i][15],
      InvoiceNotes: data[i][16],
      AssignedDate: data[i][17],
      CompletedDate: data[i][18],
      CreatedAt: data[i][19]
    });
  }
  return jsonOk_('Mechanic jobs loaded.', jobs);
}

function handleGetTeamContacts_(payload) {
  var ss = getSpreadsheet_();
  var sheet = ss.getSheetByName('Team_Contacts');
  if (!sheet) return jsonOk_('Team contacts loaded.', []);
  var data = sheet.getDataRange().getValues();
  var contacts = [];
  for (var i = 1; i < data.length; i++) {
    if (String(data[i][7]).toUpperCase() === 'ACTIVE') {
      contacts.push({
        ContactID: data[i][0],
        NameEnglish: data[i][1],
        NameArabic: data[i][2],
        DepartmentEnglish: data[i][3],
        DepartmentArabic: data[i][4],
        WhatsAppNumber: data[i][5],
        PhoneNumber: data[i][6],
        Status: data[i][7],
        DisplayOrder: data[i][8]
      });
    }
  }
  return jsonOk_('Team contacts loaded.', contacts);
}

function handleAdminGetTeamContacts_(payload) {
  requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN', 'VIEWER']);
  var ss = getSpreadsheet_();
  var sheet = ss.getSheetByName('Team_Contacts');
  if (!sheet) return jsonOk_('Admin contacts loaded.', []);
  var data = sheet.getDataRange().getValues();
  var contacts = [];
  for (var i = 1; i < data.length; i++) {
    contacts.push({
      ContactID: data[i][0],
      NameEnglish: data[i][1],
      NameArabic: data[i][2],
      DepartmentEnglish: data[i][3],
      DepartmentArabic: data[i][4],
      WhatsAppNumber: data[i][5],
      PhoneNumber: data[i][6],
      Status: data[i][7],
      DisplayOrder: data[i][8]
    });
  }
  return jsonOk_('Admin contacts loaded.', contacts);
}

function handleAdminSaveTeamContact_(payload) {
  requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  var ss = getSpreadsheet_();
  var sheet = ss.getSheetByName('Team_Contacts') || ss.insertSheet('Team_Contacts');
  var contactId = String(payload.ContactID || '').trim();

  if (contactId) {
    var data = sheet.getDataRange().getValues();
    for (var i = 1; i < data.length; i++) {
      if (String(data[i][0]) === contactId) {
        var row = i + 1;
        sheet.getRange(row, 2).setValue(payload.NameEnglish || '');
        sheet.getRange(row, 3).setValue(payload.NameArabic || '');
        sheet.getRange(row, 4).setValue(payload.DepartmentEnglish || '');
        sheet.getRange(row, 5).setValue(payload.DepartmentArabic || '');
        sheet.getRange(row, 6).setValue(payload.WhatsAppNumber || '');
        sheet.getRange(row, 7).setValue(payload.PhoneNumber || '');
        sheet.getRange(row, 8).setValue(payload.Status || 'ACTIVE');
        sheet.getRange(row, 9).setValue(Number(payload.DisplayOrder || 1));
        return jsonOk_('Contact updated successfully.', { ContactID: contactId });
      }
    }
  }

  var newId = 'CNT-' + Date.now();
  sheet.appendRow([
    newId,
    payload.NameEnglish || '',
    payload.NameArabic || '',
    payload.DepartmentEnglish || '',
    payload.DepartmentArabic || '',
    payload.WhatsAppNumber || '',
    payload.PhoneNumber || '',
    payload.Status || 'ACTIVE',
    Number(payload.DisplayOrder || 1),
    new Date().toISOString()
  ]);
  return jsonOk_('Contact created successfully.', { ContactID: newId });
}

function handleAdminDeleteTeamContact_(payload) {
  var ctx = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  return withLock_(function () {
    var ss = getSpreadsheet_();
    var sheet = ss.getSheetByName('Team_Contacts');
    if (!sheet) return jsonErr_('Team_Contacts tab not found.');
    var contactId = String(payload.ContactID || '').trim();
    if (!contactId) return jsonErr_('ContactID is required.');
    var delRes = deleteRowsByRecordIdVerifiedGas_(sheet, 'ContactID', contactId);
    if (delRes.deletedRows === 0) return jsonErr_('Contact not found.');
    if (!delRes.verifiedGone) return jsonErr_('Deletion verification failed in Google Sheets.');
    recordSheetDeletionTombstoneGas_('Team_Contacts', contactId, ctx.admin.AdminEmail, 'HARD_DELETE', 'Deleted Team Contact', 'ADMIN_PANEL');
    if (typeof getOrBumpSyncVersion_ === 'function') {
      getOrBumpSyncVersion_('Team_Contacts', 'PERMANENT_DELETE', contactId, ctx.admin.AdminEmail);
    }
    return jsonOk_('Contact permanently deleted and verified.', { verifiedGone: true, deletedRows: delRes.deletedRows });
  });
}

function handleGetEmergencyAlerts_(payload) {
  requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN', 'VIEWER']);
  var ss = getSpreadsheet_();
  var sheet = ss.getSheetByName('Emergency_Alerts');
  if (!sheet) return jsonOk_('Alerts loaded.', []);
  var data = sheet.getDataRange().getValues();
  var alerts = [];
  for (var i = 1; i < data.length; i++) {
    alerts.push({
      AlertID: data[i][0],
      RiderID: data[i][1],
      RiderName: data[i][2],
      RiderFullName: data[i][2],
      BikeID: data[i][3],
      RegistrationNumber: data[i][4],
      AlertType: data[i][5],
      Description: data[i][6],
      MediaFileID: data[i][7],
      MediaType: data[i][8],
      Status: data[i][9],
      AdminRemarks: data[i][10],
      CreatedAt: data[i][11],
      Latitude: data[i][12] || null,
      Longitude: data[i][13] || null,
      Accuracy: data[i][14] || null,
      Address: data[i][15] || '',
      LocationTimestamp: data[i][16] || '',
      GoogleMapsUrl: data[i][17] || '',
      HasLocation: Boolean(data[i][12] && data[i][13])
    });
  }
  return jsonOk_('Alerts loaded.', alerts.reverse());
}

function handleSubmitEmergencyAlert_(payload) {
  var ctx = requireRiderSession_(payload);
  var ss = getSpreadsheet_();
  var sheet = ss.getSheetByName('Emergency_Alerts') || ss.insertSheet('Emergency_Alerts');
  var alertId = 'EM-' + Date.now();
  var lat = payload.Latitude !== undefined && payload.Latitude !== null && payload.Latitude !== '' ? Number(payload.Latitude) : '';
  var lng = payload.Longitude !== undefined && payload.Longitude !== null && payload.Longitude !== '' ? Number(payload.Longitude) : '';
  var accuracy = payload.Accuracy ? Number(payload.Accuracy) : '';
  var address = String(payload.Address || '').trim();
  var locTs = String(payload.LocationTimestamp || '').trim();
  var gMapsUrl = String(payload.GoogleMapsUrl || (lat !== '' && lng !== '' ? ('https://www.google.com/maps?q=' + lat + ',' + lng) : ''));

  sheet.appendRow([
    alertId,
    ctx.rider.RiderID,
    ctx.rider.FullName || payload.RiderName || '',
    payload.BikeID || '',
    payload.RegistrationNumber || '',
    payload.AlertType || 'Bike Breakdown',
    payload.Description || '',
    '',
    payload.MimeType || 'image/jpeg',
    'OPEN',
    '',
    nowDubai_(),
    lat,
    lng,
    accuracy,
    address,
    locTs,
    gMapsUrl,
    (lat !== '' && lng !== '') ? 'TRUE' : 'FALSE'
  ]);
  return jsonOk_('Emergency alert sent.', { AlertID: alertId });
}

function handleResolveEmergencyAlert_(payload) {
  requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  var ss = getSpreadsheet_();
  var sheet = ss.getSheetByName('Emergency_Alerts');
  if (!sheet) return jsonErr_('Emergency_Alerts tab not found.');
  var alertId = String(payload.AlertID || '').trim();
  var data = sheet.getDataRange().getValues();
  for (var i = 1; i < data.length; i++) {
    if (String(data[i][0]) === alertId) {
      sheet.getRange(i + 1, 10).setValue('RESOLVED');
      sheet.getRange(i + 1, 11).setValue(payload.AdminRemarks || 'Resolved by admin');
      return jsonOk_('Emergency resolved.');
    }
  }
  return jsonErr_('Alert not found.');
}

function handleAdminSendAlertNotification_(payload) {
  requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  var ss = getSpreadsheet_();
  var notifSheet = ss.getSheetByName('Notifications') || ss.insertSheet('Notifications');
  var targetGroup = String(payload.TargetGroup || 'ALL_RIDERS').toUpperCase();
  var targetId = String(payload.TargetID || '').trim().toUpperCase();
  var title = String(payload.Title || '').trim();
  var message = String(payload.Message || '').trim();
  var priority = String(payload.Priority || 'URGENT').toUpperCase();
  if (!title || !message) return jsonErr_('Alert title and message are required.');

  var notifType = priority === 'URGENT' ? 'ADMIN_ALERT_URGENT' : (priority === 'WARNING' ? 'ADMIN_ALERT_WARNING' : 'ADMIN_ALERT_INFO');
  var recipients = [];

  if (targetGroup === 'ALL_RIDERS') {
    var ridersSheet = ss.getSheetByName('Riders');
    if (ridersSheet) {
      var rData = ridersSheet.getDataRange().getValues();
      for (var i = 1; i < rData.length; i++) {
        if (String(rData[i][10]).toUpperCase() === 'APPROVED') {
          recipients.push(String(rData[i][0]));
        }
      }
    }
  } else if (targetGroup === 'SINGLE_RIDER') {
    recipients.push(targetId);
  } else if (targetGroup === 'ALL_MECHANICS') {
    var mechSheet = ss.getSheetByName('Mechanics');
    if (mechSheet) {
      var mData = mechSheet.getDataRange().getValues();
      for (var j = 1; j < mData.length; j++) {
        if (String(mData[j][7]).toUpperCase() === 'APPROVED') {
          recipients.push(String(mData[j][0]).toUpperCase());
        }
      }
    }
  } else if (targetGroup === 'SINGLE_MECHANIC') {
    recipients.push(targetId);
  }

  var now = new Date().toISOString();
  for (var k = 0; k < recipients.length; k++) {
    notifSheet.appendRow([
      'NTF-' + Date.now() + '-' + k,
      recipients[k],
      title,
      message,
      notifType,
      'FALSE',
      now
    ]);
  }
  return jsonOk_('Alert sent to ' + recipients.length + ' recipient(s).', { sentCount: recipients.length });
}

function handleAdminGetSentAlerts_(payload) {
  requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN', 'VIEWER']);
  var ss = getSpreadsheet_();
  var sheet = ss.getSheetByName('Notifications');
  if (!sheet) return jsonOk_('Sent alerts loaded.', []);
  var data = sheet.getDataRange().getValues();
  var out = [];
  for (var i = data.length - 1; i >= 1; i--) {
    if (String(data[i][4]).indexOf('ADMIN_ALERT_') === 0) {
      out.push({
        NotificationID: data[i][0],
        RiderID: data[i][1],
        Title: data[i][2],
        Message: data[i][3],
        NotificationType: data[i][4],
        IsRead: data[i][5],
        CreatedAt: data[i][6]
      });
    }
  }
  return jsonOk_('Sent alerts loaded.', out);
}

function handleGetMechanicNotifications_(payload) {
  var ctx = requireOilJobMechanicSession_(payload);
  var mechId = String(ctx.mechanic.MechanicID).toUpperCase();
  var rows = getAllRows_(FLEDX_SHEETS.NOTIFICATIONS)
    .filter(function (n) {
      return String(n.RiderID || '').toUpperCase() === mechId;
    })
    .reverse();
  return jsonOk_('Mechanic notifications loaded.', rows);
}

function handleMarkMechanicNotificationRead_(payload) {
  var ctx = requireOilJobMechanicSession_(payload);
  var mechId = String(ctx.mechanic.MechanicID).toUpperCase();
  var notifId = String(payload.NotificationID || '').trim();
  var rows = getAllRows_(FLEDX_SHEETS.NOTIFICATIONS);
  for (var i = 0; i < rows.length; i++) {
    if (String(rows[i].RiderID || '').toUpperCase() === mechId && (notifId === 'ALL' || String(rows[i].NotificationID) === notifId)) {
      updateRowObj_(FLEDX_SHEETS.NOTIFICATIONS, rows[i]._rowIndex, { IsRead: 'TRUE' });
    }
  }
  return jsonOk_('Notification updated.', null);
}



/****************************************
 * MODULE: Chat.gs
 ****************************************/

/**
 * FLEDX DELIVERY SERVICE — Rider Live Chat (Private Conversation Isolation)
 */

function handleGetMyConversation_(payload) {
  var ctx = requireRiderSession_(payload);
  var riderId = String(ctx.rider.RiderID || '').trim().toUpperCase();
  var rows = getAllRows_(FLEDX_SHEETS.CHAT_MESSAGES).filter(function (m) {
    return String(m.RiderID || '').trim().toUpperCase() === riderId;
  }).sort(function (a, b) {
    return String(a.SentAt || '').localeCompare(String(b.SentAt || ''));
  });

  // Mark admin messages as read when rider opens conversation
  for (var i = 0; i < rows.length; i++) {
    if (String(rows[i].SenderType || '').toUpperCase() === 'ADMIN' && String(rows[i].IsRead).toUpperCase() !== 'TRUE') {
      updateRowObj_(FLEDX_SHEETS.CHAT_MESSAGES, rows[i]._rowIndex, { IsRead: 'TRUE' });
      rows[i].IsRead = 'TRUE';
    }
  }
  return jsonOk_('Conversation loaded.', rows);
}

function handleSendChatMessage_(payload) {
  var ctx = requireRiderSession_(payload);
  var riderId = String(ctx.rider.RiderID || '').trim().toUpperCase();
  var text = String(payload.MessageText || '').trim();
  var fileId = '';
  var attachType = '';

  if (payload.Base64Data && payload.MimeType) {
    fileId = savePrivateDriveFile_(
      PROP_KEYS.CHAT_FOLDER_ID,
      riderId,
      riderId + '_CHAT_' + (payload.FileName || 'photo.jpg'),
      payload.MimeType,
      payload.Base64Data
    );
    attachType = payload.MimeType;
  }

  var isLoc = payload.MessageType === 'LOCATION' || Boolean(payload.Latitude && payload.Longitude);
  var lat = payload.Latitude !== undefined && payload.Latitude !== null && payload.Latitude !== '' ? Number(payload.Latitude) : '';
  var lng = payload.Longitude !== undefined && payload.Longitude !== null && payload.Longitude !== '' ? Number(payload.Longitude) : '';
  var address = String(payload.Address || '').trim();
  var googleMapsUrl = String(payload.GoogleMapsUrl || (lat !== '' && lng !== '' ? ('https://www.google.com/maps?q=' + lat + ',' + lng) : ''));

  if (!text && !fileId && !isLoc) {
    return jsonErr_('Message text, location, or attachment is required.');
  }

  var msgId = generateId_('MSG');
  var now = nowDubai_();
  var msgRecord = {
    MessageID: msgId,
    ConversationID: 'CONV-' + riderId,
    RiderID: riderId,
    SenderType: 'RIDER',
    MessageText: text || (isLoc ? ('📍 Shared Location: ' + (address || (lat + ', ' + lng))) : ''),
    AttachmentFileID: fileId,
    AttachmentType: attachType,
    SentAt: now,
    IsRead: 'FALSE',
    MessageType: isLoc ? 'LOCATION' : 'TEXT',
    Latitude: lat,
    Longitude: lng,
    Address: address,
    GoogleMapsUrl: googleMapsUrl
  };
  appendRowObj_(FLEDX_SHEETS.CHAT_MESSAGES, msgRecord);

  return jsonOk_('Message sent.', msgRecord);
}

function handleGetUnreadMessageCount_(payload) {
  var ctx = requireRiderSession_(payload);
  var riderId = String(ctx.rider.RiderID || '').trim().toUpperCase();
  var count = getAllRows_(FLEDX_SHEETS.CHAT_MESSAGES).filter(function (m) {
    return String(m.RiderID || '').trim().toUpperCase() === riderId &&
      String(m.SenderType || '').toUpperCase() === 'ADMIN' &&
      String(m.IsRead).toUpperCase() !== 'TRUE';
  }).length;
  return jsonOk_('Unread count loaded.', { unreadCount: count });
}


/****************************************
 * MODULE: Admin.gs
 ****************************************/

/**
 * FLEDX DELIVERY SERVICE — Admin Panel & Forms App Backend Actions
 */

function normalizePlate_(val) {
  return String(val || '').replace(/\s+/g, '').toUpperCase();
}

function handleGetAdminDashboard_(payload) {
  requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN', 'VIEWER']);
  var riders = getAllRows_(FLEDX_SHEETS.RIDERS);
  var bikes = getAllRows_(FLEDX_SHEETS.BIKES);
  var handovers = getAllRows_(FLEDX_SHEETS.HANDOVER);
  var receivings = getAllRows_(FLEDX_SHEETS.RECEIVING);
  var penalties = getAllRows_(FLEDX_SHEETS.PENALTY_RECORDS);
  var inspections = getAllRows_(FLEDX_SHEETS.BIKE_INSPECTIONS);
  var maintenance = getAllRows_(FLEDX_SHEETS.MAINTENANCE_HISTORY);
  var assignments = getAllRows_(FLEDX_SHEETS.LIVE_ASSIGNED_BIKES).filter(function (a) {
    return a.AssignmentStatus === 'ACTIVE';
  });

  var activeRiderMap = {};
  for (var x = 0; x < assignments.length; x++) {
    activeRiderMap[assignments[x].RiderID] = true;
  }

  var countBy = function (arr, field, val) {
    return arr.filter(function (x) { return x[field] === val; }).length;
  };
  var groupBy = function (arr, field) {
    var map = {};
    for (var i = 0; i < arr.length; i++) {
      var k = arr[i][field] || 'Unspecified';
      map[k] = (map[k] || 0) + 1;
    }
    return map;
  };

  return jsonOk_('Admin dashboard loaded.', {
    riderStats: {
      total: riders.length,
      approved: countBy(riders, 'Status', 'APPROVED'),
      pending: countBy(riders, 'Status', 'PENDING'),
      rejected: countBy(riders, 'Status', 'REJECTED'),
      suspended: countBy(riders, 'Status', 'SUSPENDED'),
      active: Object.keys(activeRiderMap).length
    },
    bikeStats: {
      total: bikes.length,
      assigned: countBy(bikes, 'BikeStatus', 'ASSIGNED'),
      available: countBy(bikes, 'BikeStatus', 'AVAILABLE'),
      parking: countBy(bikes, 'BikeStatus', 'PARKING'),
      maintenance: countBy(bikes, 'BikeStatus', 'MAINTENANCE')
    },
    operationsStats: {
      totalHandovers: handovers.length,
      totalReceivings: receivings.length,
      pendingPenalties: countBy(penalties, 'ApprovalStatus', 'PENDING'),
      openMaintenance: countBy(maintenance, 'Status', 'OPEN'),
      totalInspections: inspections.length,
      pendingOilRequests: getAllRows_(FLEDX_SHEETS.OIL_CHANGE).filter(function (o) {
        var st = String(o.Workflow_Status || o.RequestStatus || '').toUpperCase();
        return st === 'PENDING_ADMIN_APPROVAL' || st === 'COMPLETED_PENDING_ADMIN_VERIFICATION';
      }).length,
      pendingPartsRequests:
        getAllRows_(FLEDX_SHEETS.RIDER_PART_REQUESTS).filter(function (r) { return String(r.Workflow_Status) === 'PENDING_ADMIN_APPROVAL'; }).length +
        getAllRows_(FLEDX_SHEETS.OTHER_PART_REQUESTS).filter(function (r) { return String(r.Workflow_Status) === 'PENDING_ADMIN_APPROVAL'; }).length +
        getAllRows_(FLEDX_SHEETS.REPAIR_REQUESTS).filter(function (r) { return String(r.Workflow_Status) === 'PENDING_ADMIN_APPROVAL'; }).length
    },
    reports: {
      ridersByProject: groupBy(riders, 'Project'),
      bikesByBrand: groupBy(bikes, 'BikeBrand'),
      ridersByLocation: groupBy(riders, 'WorkLocation'),
      activeAssignmentsCount: assignments.length
    },
    currentAssignments: assignments
  });
}

function handleSearchRiders_(payload) {
  requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN', 'VIEWER']);
  var q = String(payload.query || '').trim().toLowerCase();
  var riders = getAllRows_(FLEDX_SHEETS.RIDERS);
  var bikes = getAllRows_(FLEDX_SHEETS.BIKES);
  var activeList = getAllRows_(FLEDX_SHEETS.LIVE_ASSIGNED_BIKES).filter(function (a) {
    return a.AssignmentStatus === 'ACTIVE';
  });

  var out = [];
  for (var i = 0; i < riders.length; i++) {
    var r = sanitizeRider_(riders[i]);
    var asn = null;
    for (var j = 0; j < activeList.length; j++) {
      if (activeList[j].RiderID === r.RiderID) {
        asn = activeList[j];
        break;
      }
    }
    var bike = null;
    if (asn) {
      for (var k = 0; k < bikes.length; k++) {
        if (bikes[k].BikeID === asn.BikeID) {
          bike = bikes[k];
          break;
        }
      }
    }
    r.AssignmentStatus = asn ? 'ASSIGNED' : 'UNASSIGNED';
    r.AssignedBike = bike ? {
      AssignmentID: asn.AssignmentID,
      BikeID: bike.BikeID,
      RegistrationNumber: bike.RegistrationNumber,
      BikeBrand: bike.BikeBrand,
      BikeModel: bike.BikeModel,
      BikeOwner: bike.BikeOwner,
      WorkLocation: bike.WorkLocation,
      AssignedDate: asn.AssignedDate
    } : null;

    if (!q) {
      out.push(r);
    } else {
      var plate = r.AssignedBike ? String(r.AssignedBike.RegistrationNumber || '').toLowerCase() : '';
      if (
        String(r.RiderID || '').toLowerCase().indexOf(q) !== -1 ||
        String(r.FullName || '').toLowerCase().indexOf(q) !== -1 ||
        String(r.Mobile || '').toLowerCase().indexOf(q) !== -1 ||
        plate.indexOf(q) !== -1
      ) {
        out.push(r);
      }
    }
  }
  return jsonOk_('Riders search results loaded.', out);
}

function handleGetAvailableBikes_(payload) {
  requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN', 'VIEWER']);
  var bikes = getAllRows_(FLEDX_SHEETS.BIKES).filter(function (b) {
    return String(b.BikeStatus || '').toUpperCase() === 'AVAILABLE';
  });
  return jsonOk_('Available bikes loaded.', bikes);
}

function handleSearchBikes_(payload) {
  requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN', 'VIEWER']);
  var q = String(payload.query || '').trim().toLowerCase();
  var bikes = getAllRows_(FLEDX_SHEETS.BIKES);
  var activeList = getAllRows_(FLEDX_SHEETS.LIVE_ASSIGNED_BIKES).filter(function (a) {
    return a.AssignmentStatus === 'ACTIVE';
  });
  var out = [];
  for (var i = 0; i < bikes.length; i++) {
    var b = bikes[i];
    if (
      !q ||
      String(b.BikeID || '').toLowerCase().indexOf(q) !== -1 ||
      String(b.RegistrationNumber || '').toLowerCase().indexOf(q) !== -1 ||
      String(b.BikeBrand || '').toLowerCase().indexOf(q) !== -1
    ) {
      var asn = null;
      for (var j = 0; j < activeList.length; j++) {
        if (activeList[j].BikeID === b.BikeID) {
          asn = activeList[j];
          break;
        }
      }
      b.CurrentAssignment = asn;
      out.push(b);
    }
  }
  return jsonOk_('Bikes search results loaded.', out);
}

function handleGetAllRiders_(payload) {
  requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN', 'VIEWER']);
  var tombMap = getActiveTombstoneMapGas_();
  var riders = getAllRows_(FLEDX_SHEETS.RIDERS)
    .filter(function (r) {
      return String(r.Is_Deleted || '').trim().toUpperCase() !== 'TRUE' &&
        !isRecordTombstonedGas_(FLEDX_SHEETS.RIDERS, r.RiderID, tombMap, 'HARD_DELETE');
    })
    .map(sanitizeRider_);
  return jsonOk_('Riders loaded.', riders);
}

function handleApproveRider_(payload) {
  var ctx = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  var riderId = String(payload.RiderID || '').trim();
  var rider = findRowObj_(FLEDX_SHEETS.RIDERS, 'RiderID', riderId);
  if (!rider) return jsonErr_('Rider not found.');
  var now = nowDubai_();
  updateRowObj_(FLEDX_SHEETS.RIDERS, rider._rowIndex, {
    Status: 'APPROVED',
    ApprovedBy: ctx.admin.AdminEmail,
    ApprovalDate: now,
    RejectionReason: '',
    UpdatedAt: now
  });
  createNotification_(riderId, 'Registration Approved', 'Welcome to FLEDX! Your rider account is now approved.', 'REGISTRATION_APPROVED');
  logActivity_('ADMIN', ctx.admin.AdminID, 'APPROVE_RIDER', 'Approved rider ' + riderId);
  return jsonOk_('Rider approved.', null);
}

function handleRejectRider_(payload) {
  var ctx = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  var riderId = String(payload.RiderID || '').trim();
  var reason = String(payload.RejectionReason || 'Does not meet requirements').trim();
  var rider = findRowObj_(FLEDX_SHEETS.RIDERS, 'RiderID', riderId);
  if (!rider) return jsonErr_('Rider not found.');
  updateRowObj_(FLEDX_SHEETS.RIDERS, rider._rowIndex, {
    Status: 'REJECTED',
    RejectionReason: reason,
    UpdatedAt: nowDubai_()
  });
  logActivity_('ADMIN', ctx.admin.AdminID, 'REJECT_RIDER', 'Rejected rider ' + riderId + ': ' + reason);
  return jsonOk_('Rider rejected.', null);
}

function handleSuspendRider_(payload) {
  var ctx = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  var riderId = String(payload.RiderID || '').trim();
  var nextStatus = String(payload.Status || 'SUSPENDED').trim();
  if (['SUSPENDED', 'APPROVED'].indexOf(nextStatus) === -1) return jsonErr_('Invalid status.');
  var rider = findRowObj_(FLEDX_SHEETS.RIDERS, 'RiderID', riderId);
  if (!rider) return jsonErr_('Rider not found.');
  updateRowObj_(FLEDX_SHEETS.RIDERS, rider._rowIndex, { Status: nextStatus, UpdatedAt: nowDubai_() });
  logActivity_('ADMIN', ctx.admin.AdminID, nextStatus === 'SUSPENDED' ? 'SUSPEND_RIDER' : 'REACTIVATE_RIDER', 'Set ' + riderId + ' to ' + nextStatus);
  return jsonOk_('Rider status updated to ' + nextStatus + '.', null);
}

function handleAdminUpdateRider_(payload) {
  var ctx = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  var rider = findRowObj_(FLEDX_SHEETS.RIDERS, 'RiderID', payload.RiderID);
  if (!rider) return jsonErr_('Rider not found.');
  var ts = nowDubai_();
  var updates = { UpdatedAt: ts };
  var cols = ['FullName', 'Mobile', 'Email', 'Project', 'BikeBrand', 'BikeOwner', 'WorkLocation'];
  for (var i = 0; i < cols.length; i++) {
    var k = cols[i];
    if (payload[k] !== undefined) updates[k] = String(payload[k]).trim();
  }
  var lockNote = '';
  if (payload.ProfileLocked !== undefined) {
    var nextLock = String(payload.ProfileLocked).trim().toUpperCase() === 'TRUE' ? 'TRUE' : 'FALSE';
    updates.ProfileLocked = nextLock;
    if (nextLock === 'FALSE') {
      updates.ProfileUpdatedOnceAt = '';
      lockNote = ' (unlocked Rider profile editing)';
    } else {
      updates.ProfileUpdatedOnceAt = String(rider.ProfileUpdatedOnceAt || ts);
      lockNote = ' (locked Rider profile editing)';
    }
  }
  updateRowObj_(FLEDX_SHEETS.RIDERS, rider._rowIndex, updates);
  logActivity_('ADMIN', ctx.admin.AdminID, 'UPDATE_RIDER', 'Updated rider ' + rider.RiderID + lockNote);
  var msg = payload.ProfileLocked !== undefined
    ? (updates.ProfileLocked === 'FALSE' ? 'Rider profile editing unlocked.' : 'Rider profile editing locked.')
    : 'Rider updated.';
  return jsonOk_(msg, sanitizeRider_(findRowObj_(FLEDX_SHEETS.RIDERS, 'RiderID', rider.RiderID)));
}

function handleGetAllBikes_(payload) {
  requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN', 'VIEWER']);
  var tombMap = getActiveTombstoneMapGas_();
  var bikes = getAllRows_(FLEDX_SHEETS.BIKES).filter(function (b) {
    return String(b.Is_Deleted || '').trim().toUpperCase() !== 'TRUE' &&
      !isRecordTombstonedGas_(FLEDX_SHEETS.BIKES, b.BikeID, tombMap, 'HARD_DELETE');
  });
  return jsonOk_('Bikes loaded.', bikes);
}

function handleAddBike_(payload) {
  var ctx = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  return withLock_(function () {
    var bikeId = String(payload.BikeID || generateId_('BIKE')).trim().toUpperCase();
    var regNo = String(payload.RegistrationNumber || '').trim().toUpperCase();
    if (findRowObj_(FLEDX_SHEETS.BIKES, 'BikeID', bikeId)) {
      return jsonErr_('Bike ID "' + bikeId + '" already exists.');
    }
    var bikes = getAllRows_(FLEDX_SHEETS.BIKES);
    if (regNo) {
      for (var i = 0; i < bikes.length; i++) {
        if (normalizePlate_(bikes[i].RegistrationNumber) === normalizePlate_(regNo)) {
          return jsonErr_('Registration Number "' + regNo + '" already exists.');
        }
      }
    }

    var rawStatus = String(payload.BikeStatus || 'AVAILABLE').trim().toUpperCase();
    var bikeStatus = ['AVAILABLE', 'PARKING', 'MAINTENANCE'].indexOf(rawStatus) !== -1 ? rawStatus : 'AVAILABLE';
    var now = nowDubai_();

    var docId = generateId_('DOC');
    var mulkiyaFileId = '';
    var mulkiyaViewLink = '';
    if (payload.MulkiyaBase64 && payload.MulkiyaMimeType) {
      var cleanB64 = String(payload.MulkiyaBase64);
      if (cleanB64.indexOf(',') !== -1) cleanB64 = cleanB64.split(',')[1];
      var uploaded = savePrivateDriveFileWithMeta_(
        PROP_KEYS.MULKIYA_FOLDER_ID,
        bikeId,
        bikeId + '_MULKIYA_' + (payload.MulkiyaFileName || 'mulkiya.jpg'),
        payload.MulkiyaMimeType,
        cleanB64,
        {
          fileType: 'MULKIYA',
          relatedRecordId: docId,
          relatedBikeId: bikeId,
          uploadedBy: ctx.admin.AdminEmail,
          documentStatus: 'ACTIVE'
        }
      );
      mulkiyaFileId = uploaded.fileId;
      mulkiyaViewLink = uploaded.driveViewLink;
      appendRowObj_(FLEDX_SHEETS.DOCUMENTS, {
        DocumentID: docId,
        RiderID: '',
        BikeID: bikeId,
        DocumentType: 'MULKIYA',
        DriveFileID: mulkiyaFileId,
        File_ID: mulkiyaFileId,
        Drive_View_Link: uploaded.driveViewLink,
        Drive_Download_Link: uploaded.driveDownloadLink,
        FileName: payload.MulkiyaFileName || 'mulkiya.jpg',
        UploadDate: now,
        ExpiryDate: payload.MulkiyaExpiry || '',
        ReviewStatus: 'APPROVED',
        Document_Status: 'ACTIVE',
        IsReplaced: 'FALSE',
        PreviousDocumentID: '',
        ReplacedByDocID: '',
        ReplacedBy: '',
        ReplacedAt: '',
        AdminRemarks: 'Uploaded during bike registration',
        ReviewedBy: ctx.admin.AdminEmail,
        ReviewedAt: now
      });
    }

    var mInfo = computeMulkiyaInfo_(String(payload.MulkiyaExpiry || '').trim(), mulkiyaFileId);
    var newBike = {
      BikeID: bikeId,
      BikeBrand: String(payload.BikeBrand || '').trim(),
      BikeModel: String(payload.BikeModel || '').trim(),
      RegistrationNumber: regNo,
      ChassisNumber: String(payload.ChassisNumber || '').trim(),
      EngineNumber: String(payload.EngineNumber || '').trim(),
      CurrentKM: Number(payload.CurrentKM || 0),
      BikeStatus: bikeStatus,
      BikeOwner: String(payload.BikeOwner || '').trim(),
      WorkLocation: String(payload.WorkLocation || '').trim(),
      ParkingLocation: bikeStatus === 'PARKING' ? String(payload.WorkLocation || '').trim() : '',
      MulkiyaFileID: mulkiyaFileId,
      MulkiyaExpiry: String(payload.MulkiyaExpiry || '').trim(),
      Mulkiya_Expiry_Date: mInfo.Mulkiya_Expiry_Date,
      Mulkiya_Status: mInfo.Mulkiya_Status,
      Days_To_Expiry: mInfo.Days_To_Expiry === null ? '' : mInfo.Days_To_Expiry,
      Mulkiya_Drive_File_ID: mulkiyaFileId,
      Mulkiya_View_Link: mulkiyaViewLink,
      CreatedAt: now,
      UpdatedAt: now,
      Last_Updated_At: now
    };
    appendRowObj_(FLEDX_SHEETS.BIKES, newBike);
    if (bikeStatus === 'MAINTENANCE') {
      appendRowObj_(FLEDX_SHEETS.MAINTENANCE_HISTORY, {
        MaintenanceID: generateId_('MNT'),
        BikeID: bikeId,
        RegistrationNumber: regNo,
        InspectionID: '',
        IssueSummary: 'Registered directly into MAINTENANCE status',
        Status: 'OPEN',
        ReportedBy: ctx.admin.AdminEmail,
        ResolvedBy: '',
        ResolvedAt: '',
        ResolutionNotes: '',
        CreatedAt: now
      });
    }
    logActivity_('ADMIN', ctx.admin.AdminID, 'ADD_BIKE', 'Added bike ' + bikeId + ' (' + (regNo || 'No Plate') + ') [' + bikeStatus + ']');
    return jsonOk_('Bike saved successfully.', newBike);
  });
}

function handleUpdateBike_(payload) {
  var ctx = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  var bike = findRowObj_(FLEDX_SHEETS.BIKES, 'BikeID', payload.BikeID);
  if (!bike) return jsonErr_('Bike not found.');

  var mulkiyaFileId = bike.MulkiyaFileID;
  var mulkiyaViewLink = bike.Mulkiya_View_Link || '';
  if (payload.MulkiyaBase64 && payload.MulkiyaMimeType) {
    var cleanB64 = String(payload.MulkiyaBase64);
    if (cleanB64.indexOf(',') !== -1) cleanB64 = cleanB64.split(',')[1];
    var newDocId = generateId_('DOC');
    var uploaded = savePrivateDriveFileWithMeta_(
      PROP_KEYS.MULKIYA_FOLDER_ID,
      bike.BikeID,
      bike.BikeID + '_MULKIYA_' + (payload.MulkiyaFileName || 'mulkiya.pdf'),
      payload.MulkiyaMimeType,
      cleanB64,
      {
        fileType: 'MULKIYA',
        relatedRecordId: newDocId,
        relatedBikeId: bike.BikeID,
        uploadedBy: ctx.admin.AdminEmail,
        documentStatus: 'ACTIVE'
      }
    );
    mulkiyaFileId = uploaded.fileId;
    mulkiyaViewLink = uploaded.driveViewLink;
    var allDocs = getAllRows_(FLEDX_SHEETS.DOCUMENTS);
    var prevDocId = '';
    for (var dIdx = 0; dIdx < allDocs.length; dIdx++) {
      var dRow = allDocs[dIdx];
      if (String(dRow.BikeID) === String(bike.BikeID) && String(dRow.DocumentType).toUpperCase() === 'MULKIYA' && String(dRow.IsReplaced || '').toUpperCase() !== 'TRUE') {
        prevDocId = dRow.DocumentID;
        updateRowObj_(FLEDX_SHEETS.DOCUMENTS, dRow._rowIndex, {
          IsReplaced: 'TRUE',
          Document_Status: 'REPLACED',
          ReplacedByDocID: newDocId,
          ReplacedBy: ctx.admin.AdminEmail,
          ReplacedAt: nowDubai_()
        });
      }
    }
    appendRowObj_(FLEDX_SHEETS.DOCUMENTS, {
      DocumentID: newDocId,
      RiderID: '',
      BikeID: bike.BikeID,
      DocumentType: 'MULKIYA',
      DriveFileID: mulkiyaFileId,
      File_ID: mulkiyaFileId,
      Drive_View_Link: uploaded.driveViewLink,
      Drive_Download_Link: uploaded.driveDownloadLink,
      FileName: payload.MulkiyaFileName || 'mulkiya.pdf',
      UploadDate: nowDubai_(),
      ExpiryDate: payload.MulkiyaExpiry || bike.MulkiyaExpiry || '',
      ReviewStatus: 'APPROVED',
      Document_Status: 'ACTIVE',
      IsReplaced: 'FALSE',
      PreviousDocumentID: prevDocId,
      ReplacedByDocID: '',
      ReplacedBy: '',
      ReplacedAt: '',
      AdminRemarks: prevDocId ? 'Replaced Mulkiya by Admin' : 'Uploaded by Admin',
      ReviewedBy: ctx.admin.AdminEmail,
      ReviewedAt: nowDubai_()
    });
  }

  var nextExpiryVal = payload.MulkiyaExpiry !== undefined ? payload.MulkiyaExpiry : bike.MulkiyaExpiry;
  var mInfo = computeMulkiyaInfo_(nextExpiryVal, mulkiyaFileId);
  var nowTs = nowDubai_();
  updateRowObj_(FLEDX_SHEETS.BIKES, bike._rowIndex, {
    BikeBrand: payload.BikeBrand !== undefined ? payload.BikeBrand : bike.BikeBrand,
    BikeModel: payload.BikeModel !== undefined ? payload.BikeModel : bike.BikeModel,
    RegistrationNumber: payload.RegistrationNumber !== undefined ? payload.RegistrationNumber : bike.RegistrationNumber,
    ChassisNumber: payload.ChassisNumber !== undefined ? payload.ChassisNumber : bike.ChassisNumber,
    EngineNumber: payload.EngineNumber !== undefined ? payload.EngineNumber : bike.EngineNumber,
    CurrentKM: payload.CurrentKM !== undefined ? Number(payload.CurrentKM) : bike.CurrentKM,
    BikeStatus: payload.BikeStatus !== undefined ? payload.BikeStatus : bike.BikeStatus,
    BikeOwner: payload.BikeOwner !== undefined ? payload.BikeOwner : bike.BikeOwner,
    WorkLocation: payload.WorkLocation !== undefined ? payload.WorkLocation : bike.WorkLocation,
    ParkingLocation: payload.ParkingLocation !== undefined ? payload.ParkingLocation : bike.ParkingLocation,
    MulkiyaFileID: mulkiyaFileId,
    MulkiyaExpiry: nextExpiryVal,
    Mulkiya_Expiry_Date: mInfo.Mulkiya_Expiry_Date,
    Mulkiya_Status: mInfo.Mulkiya_Status,
    Days_To_Expiry: mInfo.Days_To_Expiry === null ? '' : mInfo.Days_To_Expiry,
    Mulkiya_Drive_File_ID: mulkiyaFileId,
    Mulkiya_View_Link: mulkiyaViewLink,
    UpdatedAt: nowTs,
    Last_Updated_At: nowTs
  });
  logActivity_('ADMIN', ctx.admin.AdminID, 'UPDATE_BIKE', 'Updated bike ' + bike.BikeID);
  return jsonOk_('Bike updated.', null);
}

function handleCreateHandover_(payload) {
  var ctx = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  return withLock_(function () {
    var riderId = String(payload.RiderID || '').trim().toUpperCase();
    var bikeId = String(payload.BikeID || '').trim().toUpperCase();
    if (!riderId) return jsonErr_('Please select an approved rider for handover.');
    if (!bikeId) return jsonErr_('Please select an AVAILABLE bike for handover.');

    var rider = findRowObj_(FLEDX_SHEETS.RIDERS, 'RiderID', riderId);
    if (!rider || rider.Status !== 'APPROVED') return jsonErr_('Selected rider must be APPROVED.');

    var activeAssignments = getAllRows_(FLEDX_SHEETS.LIVE_ASSIGNED_BIKES).filter(function (a) {
      return a.AssignmentStatus === 'ACTIVE';
    });
    for (var i = 0; i < activeAssignments.length; i++) {
      if (activeAssignments[i].RiderID === rider.RiderID) return jsonErr_('RIDER ALREADY HAS A BIKE');
      if (activeAssignments[i].BikeID === bikeId) return jsonErr_('Bike already has an active assignment.');
    }

    var bike = findRowObj_(FLEDX_SHEETS.BIKES, 'BikeID', bikeId);
    if (!bike) return jsonErr_('Selected bike not found.');
    if (String(bike.BikeStatus || '').toUpperCase() !== 'AVAILABLE') {
      return jsonErr_('Selected bike is currently ' + bike.BikeStatus + '. Only AVAILABLE bikes can be handed over.');
    }

    var now = nowDubai_();
    var handoverDate = String(payload.HandoverDate || todayDubai_()).trim() || todayDubai_();
    var handoverTime = String(payload.HandoverTime || now.split(' ')[1].substring(0, 5)).trim();
    var projectVal = String(payload.Project || rider.Project || '').trim();
    var locationVal = String(payload.WorkLocation || rider.WorkLocation || bike.WorkLocation || '').trim();
    var brandVal = String(payload.BikeBrand || bike.BikeBrand || '').trim();
    var ownerVal = String(payload.BikeOwner || bike.BikeOwner || '').trim();

    var bikePhotoFileId = '';
    if (payload.BikePhotoBase64 && payload.BikePhotoMimeType) {
      var cleanB64 = String(payload.BikePhotoBase64);
      if (cleanB64.indexOf(',') !== -1) cleanB64 = cleanB64.split(',')[1];
      var folderKey = getProp_(PROP_KEYS.HANDOVER_FOLDER_ID) ? PROP_KEYS.HANDOVER_FOLDER_ID : PROP_KEYS.BIKE_PHOTOS_FOLDER_ID;
      bikePhotoFileId = savePrivateDriveFile_(
        folderKey,
        bike.BikeID,
        bike.BikeID + '_HANDOVER_' + (payload.BikePhotoFileName || 'handover.jpg'),
        payload.BikePhotoMimeType,
        cleanB64
      );
    }

    var hndRecord = {
      HandoverID: generateId_('HND'),
      RiderID: rider.RiderID,
      RiderName: rider.FullName,
      BikeID: bike.BikeID,
      RegistrationNumber: bike.RegistrationNumber,
      BikeBrand: brandVal,
      BikeOwner: ownerVal,
      Project: projectVal,
      WorkLocation: locationVal,
      MulkiyaGiven: String(payload.MulkiyaGiven || ''),
      HelmetGiven: String(payload.HelmetGiven || ''),
      BikePhotoFileID: bikePhotoFileId,
      HandoverDate: handoverDate,
      HandoverTime: handoverTime,
      AdminEmail: ctx.admin.AdminEmail,
      Remarks: payload.Remarks || '',
      CreatedAt: now
    };
    appendRowObj_(FLEDX_SHEETS.HANDOVER, hndRecord);

    appendRowObj_(FLEDX_SHEETS.LIVE_ASSIGNED_BIKES, {
      AssignmentID: generateId_('ASN'),
      RiderID: rider.RiderID,
      RiderName: rider.FullName,
      BikeID: bike.BikeID,
      BikeBrand: brandVal,
      RegistrationNumber: bike.RegistrationNumber,
      WorkLocation: locationVal,
      AssignedDate: handoverDate,
      AssignmentStatus: 'ACTIVE',
      UpdatedAt: now
    });

    updateRowObj_(FLEDX_SHEETS.BIKES, bike._rowIndex, {
      BikeStatus: 'ASSIGNED',
      ParkingLocation: '',
      WorkLocation: locationVal || bike.WorkLocation,
      UpdatedAt: now
    });
    updateRowObj_(FLEDX_SHEETS.RIDERS, rider._rowIndex, {
      Project: projectVal || rider.Project,
      WorkLocation: locationVal || rider.WorkLocation,
      UpdatedAt: now
    });

    createNotification_(rider.RiderID, 'Bike Assigned', 'Bike ' + (brandVal || bike.BikeBrand) + ' (' + bike.RegistrationNumber + ') has been handed over to you.', 'BIKE_ASSIGNED');
    logActivity_('ADMIN', ctx.admin.AdminID, 'BIKE_HANDOVER', 'Handed over ' + bike.BikeID + ' to ' + rider.RiderID);
    return jsonOk_('Bike handover completed successfully.', hndRecord);
  });
}

function handleCreateReceiving_(payload) {
  var ctx = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  return withLock_(function () {
    var riderId = String(payload.RiderID || '').trim().toUpperCase();
    if (!riderId) return jsonErr_('Please select a rider.');

    var active = getAllRows_(FLEDX_SHEETS.LIVE_ASSIGNED_BIKES).filter(function (a) {
      return a.RiderID === riderId && a.AssignmentStatus === 'ACTIVE';
    })[0];
    if (!active) return jsonErr_('NO BIKE ASSIGNED');

    var rawNext = String(payload.NextBikeStatus || 'PARKING').trim().toUpperCase();
    var nextBikeStatus = ['PARKING', 'AVAILABLE', 'MAINTENANCE'].indexOf(rawNext) !== -1 ? rawNext : 'PARKING';
    var allowedParking = ['HALA CARS', 'ABU DHABI', 'MADINA ZAYED', 'DUBAI', 'AL AIN'];
    var parkingLocation = nextBikeStatus === 'PARKING' ? String(payload.ParkingLocation || '').trim().toUpperCase() : '';
    if (nextBikeStatus === 'PARKING' && allowedParking.indexOf(parkingLocation) === -1) {
      return jsonErr_('Valid Parking Location is required when Next Bike Status is Parking (HALA CARS, ABU DHABI, MADINA ZAYED, DUBAI, AL AIN).');
    }

    var bike = findRowObj_(FLEDX_SHEETS.BIKES, 'BikeID', active.BikeID);
    var now = nowDubai_();
    var rcvId = generateId_('RCV');

    var photoIds = [];
    var photoInputs = Array.isArray(payload.Photos) ? payload.Photos : [];
    if (!photoInputs.length && payload.PhotoBase64 && payload.PhotoMimeType) {
      photoInputs.push({ Base64Data: payload.PhotoBase64, MimeType: payload.PhotoMimeType, FileName: payload.PhotoFileName });
    }
    var folderKey = getProp_(PROP_KEYS.RECEIVING_FOLDER_ID) ? PROP_KEYS.RECEIVING_FOLDER_ID : PROP_KEYS.BIKE_PHOTOS_FOLDER_ID;
    for (var i = 0; i < photoInputs.length; i++) {
      var p = photoInputs[i];
      if (p && p.Base64Data && p.MimeType) {
        var cleanB64 = String(p.Base64Data);
        if (cleanB64.indexOf(',') !== -1) cleanB64 = cleanB64.split(',')[1];
        photoIds.push(savePrivateDriveFile_(folderKey, active.BikeID, active.BikeID + '_RCV_' + (i + 1) + '_' + (p.FileName || 'photo.jpg'), p.MimeType, cleanB64));
      }
    }

    var damageList = Array.isArray(payload.DamageChecklist) ? payload.DamageChecklist.join(', ') : String(payload.DamageChecklist || '');
    var missingList = Array.isArray(payload.MissingItemsChecklist) ? payload.MissingItemsChecklist.join(', ') : String(payload.MissingItemsChecklist || '');
    var penaltyProposed = String(payload.PenaltyProposed || '').toUpperCase() === 'TRUE' || payload.PenaltyProposed === true;
    var penaltyAmount = penaltyProposed ? Number(payload.PenaltyAmount || 0) : 0;
    var penaltyReason = penaltyProposed ? String(payload.PenaltyReason || '').trim() : '';

    var recDate = String(payload.ReceivingDate || todayDubai_()).trim() || todayDubai_();
    var recTime = String(payload.ReceivingTime || now.split(' ')[1].substring(0, 5)).trim();

    var rcvRecord = {
      ReceivingID: rcvId,
      RiderID: active.RiderID,
      RiderName: active.RiderName,
      BikeID: active.BikeID,
      RegistrationNumber: active.RegistrationNumber,
      ReceivingDate: recDate,
      ReceivingTime: recTime,
      MulkiyaReturned: String(payload.MulkiyaReturned || ''),
      HelmetReturned: String(payload.HelmetReturned || ''),
      BikeCondition: String(payload.BikeCondition || ''),
      DamageChecklist: damageList,
      MissingItemsChecklist: missingList,
      PenaltyProposed: penaltyProposed ? 'TRUE' : 'FALSE',
      PenaltyAmount: penaltyAmount,
      PenaltyReason: penaltyReason,
      NextBikeStatus: nextBikeStatus,
      ParkingLocation: parkingLocation,
      PhotoFileIDs: photoIds.join(','),
      AdminEmail: ctx.admin.AdminEmail,
      Remarks: String(payload.Remarks || ''),
      CreatedAt: now
    };
    appendRowObj_(FLEDX_SHEETS.RECEIVING, rcvRecord);

    updateRowObj_(FLEDX_SHEETS.LIVE_ASSIGNED_BIKES, active._rowIndex, {
      AssignmentStatus: 'INACTIVE',
      UpdatedAt: now
    });
    if (bike) {
      updateRowObj_(FLEDX_SHEETS.BIKES, bike._rowIndex, {
        BikeStatus: nextBikeStatus,
        ParkingLocation: parkingLocation,
        WorkLocation: parkingLocation || bike.WorkLocation,
        UpdatedAt: now
      });
    }

    if (nextBikeStatus === 'MAINTENANCE') {
      appendRowObj_(FLEDX_SHEETS.MAINTENANCE_HISTORY, {
        MaintenanceID: generateId_('MNT'),
        BikeID: active.BikeID,
        RegistrationNumber: active.RegistrationNumber,
        InspectionID: '',
        IssueSummary: [payload.BikeCondition, damageList, missingList, payload.Remarks].filter(Boolean).join(' · ') || 'Moved to maintenance via Receiving',
        Status: 'OPEN',
        ReportedBy: ctx.admin.AdminEmail,
        ResolvedBy: '',
        ResolvedAt: '',
        ResolutionNotes: '',
        CreatedAt: now
      });
    }

    if (penaltyProposed && penaltyAmount > 0) {
      var penId = generateId_('PEN');
      var penReason = penaltyReason || 'Receiving damage/missing item proposal';
      appendRowObj_(FLEDX_SHEETS.PENALTY_RECORDS, {
        PenaltyID: penId,
        PenaltyDate: recDate,
        Source: 'RECEIVING',
        ReferenceID: rcvId,
        RiderID: active.RiderID,
        RiderName: active.RiderName,
        BikeID: active.BikeID,
        RegistrationNumber: active.RegistrationNumber,
        ProposedAmount: penaltyAmount,
        FinalAmount: penaltyAmount,
        PaidAmount: 0,
        OutstandingBalance: 0,
        PaymentStatus: 'N/A',
        Reason: penReason,
        Description: [damageList, missingList, payload.Remarks].filter(Boolean).join(' · '),
        ApprovalStatus: 'PENDING',
        RejectionReason: '',
        ProposedBy: ctx.admin.AdminEmail,
        ReviewedBy: '',
        ReviewedAt: '',
        PaidAt: '',
        AdminRemarks: '',
        CreatedAt: now,
        UpdatedAt: now,
        Is_Deleted: 'FALSE'
      });
      createNotification_(
        active.RiderID,
        'New Penalty Proposed (Pending Admin Approval)',
        'Penalty ' + penId + ' for ' + penaltyAmount + ' AED (' + penReason + ') was proposed during bike receiving and awaits Admin approval.',
        'PENALTY_PROPOSED'
      );
    }

    createNotification_(active.RiderID, 'Bike Received', 'Bike ' + active.RegistrationNumber + ' has been received back by FLEDX.', 'BIKE_RECEIVED');
    logActivity_('ADMIN', ctx.admin.AdminID, 'BIKE_RECEIVING', 'Received ' + active.BikeID + ' from ' + active.RiderID + ' -> ' + nextBikeStatus);
    return jsonOk_('Bike received and rider bike access closed.', rcvRecord);
  });
}

function handleCreateBikeInspection_(payload) {
  var ctx = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  return withLock_(function () {
    var bikeId = String(payload.BikeID || '').trim().toUpperCase();
    if (!bikeId) return jsonErr_('Please select a bike to inspect.');
    var bike = findRowObj_(FLEDX_SHEETS.BIKES, 'BikeID', bikeId);
    if (!bike) return jsonErr_('Selected bike not found.');

    var now = nowDubai_();
    var inspId = generateId_('INS');
    var photoIds = [];
    var photoInputs = Array.isArray(payload.Photos) ? payload.Photos : [];
    var folderKey = getProp_(PROP_KEYS.INSPECTION_FOLDER_ID) ? PROP_KEYS.INSPECTION_FOLDER_ID : PROP_KEYS.BIKE_PHOTOS_FOLDER_ID;
    for (var i = 0; i < photoInputs.length; i++) {
      var p = photoInputs[i];
      if (p && p.Base64Data && p.MimeType) {
        var cleanB64 = String(p.Base64Data);
        if (cleanB64.indexOf(',') !== -1) cleanB64 = cleanB64.split(',')[1];
        photoIds.push(savePrivateDriveFile_(folderKey, bike.BikeID, bike.BikeID + '_INS_' + (i + 1) + '_' + (p.FileName || 'insp.jpg'), p.MimeType, cleanB64));
      }
    }

    var issues = Array.isArray(payload.IssueChecklist) ? payload.IssueChecklist.join(', ') : String(payload.IssueChecklist || '');
    var rawNext = String(payload.NextBikeStatus || '').trim().toUpperCase();
    var validNext = ['AVAILABLE', 'MAINTENANCE', 'PARKING'].indexOf(rawNext) !== -1 ? rawNext : '';

    var record = {
      InspectionID: inspId,
      BikeID: bike.BikeID,
      RegistrationNumber: bike.RegistrationNumber,
      BikeBrand: bike.BikeBrand,
      InspectionResult: String(payload.InspectionResult || ''),
      IssueChecklist: issues,
      Description: String(payload.Description || ''),
      Remarks: String(payload.Remarks || ''),
      NextBikeStatus: validNext || bike.BikeStatus,
      PhotoFileIDs: photoIds.join(','),
      InspectedBy: ctx.admin.AdminEmail,
      InspectionDate: todayDubai_(),
      CreatedAt: now
    };
    appendRowObj_(FLEDX_SHEETS.BIKE_INSPECTIONS, record);

    if (validNext) {
      updateRowObj_(FLEDX_SHEETS.BIKES, bike._rowIndex, { BikeStatus: validNext, UpdatedAt: now });
    }
    if (validNext === 'MAINTENANCE' || String(payload.InspectionResult || '') === 'Maintenance Required') {
      appendRowObj_(FLEDX_SHEETS.MAINTENANCE_HISTORY, {
        MaintenanceID: generateId_('MNT'),
        BikeID: bike.BikeID,
        RegistrationNumber: bike.RegistrationNumber,
        InspectionID: inspId,
        IssueSummary: [payload.InspectionResult, issues, payload.Description, payload.Remarks].filter(Boolean).join(' · ') || 'Inspection flagged maintenance',
        Status: 'OPEN',
        ReportedBy: ctx.admin.AdminEmail,
        ResolvedBy: '',
        ResolvedAt: '',
        ResolutionNotes: '',
        CreatedAt: now
      });
    }
    logActivity_('ADMIN', ctx.admin.AdminID, 'BIKE_INSPECTION', 'Inspected ' + bike.BikeID + ' -> ' + record.NextBikeStatus);
    return jsonOk_('Bike inspection saved.', record);
  });
}

function handleGetBikeInspections_(payload) {
  requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN', 'VIEWER']);
  return jsonOk_('Bike inspections loaded.', getAllRows_(FLEDX_SHEETS.BIKE_INSPECTIONS).reverse());
}

function handleGetMaintenanceHistory_(payload) {
  requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN', 'VIEWER']);
  return jsonOk_('Maintenance history loaded.', getAllRows_(FLEDX_SHEETS.MAINTENANCE_HISTORY).reverse());
}

function handleResolveMaintenance_(payload) {
  var ctx = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  var bikeId = String(payload.BikeID || '').trim().toUpperCase();
  var bike = findRowObj_(FLEDX_SHEETS.BIKES, 'BikeID', bikeId);
  if (!bike) return jsonErr_('Bike not found.');
  var now = nowDubai_();
  var nextStatus = String(payload.NextBikeStatus || 'AVAILABLE').toUpperCase();
  if (['AVAILABLE', 'PARKING'].indexOf(nextStatus) === -1) nextStatus = 'AVAILABLE';
  updateRowObj_(FLEDX_SHEETS.BIKES, bike._rowIndex, { BikeStatus: nextStatus, UpdatedAt: now });
  var rows = getAllRows_(FLEDX_SHEETS.MAINTENANCE_HISTORY);
  for (var i = 0; i < rows.length; i++) {
    if (String(rows[i].BikeID).toUpperCase() === bikeId && rows[i].Status === 'OPEN') {
      updateRowObj_(FLEDX_SHEETS.MAINTENANCE_HISTORY, rows[i]._rowIndex, {
        Status: 'COMPLETED',
        ResolvedBy: ctx.admin.AdminEmail,
        ResolvedAt: now,
        ResolutionNotes: String(payload.ResolutionNotes || '')
      });
    }
  }
  logActivity_('ADMIN', ctx.admin.AdminID, 'RESOLVE_MAINTENANCE', 'Marked ' + bikeId + ' as ' + nextStatus);
  return jsonOk_('Bike ' + bikeId + ' marked ' + nextStatus + '.', null);
}

function handleGetPenaltyRecords_(payload) {
  requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN', 'VIEWER']);
  var rows = getAllRows_(FLEDX_SHEETS.PENALTY_RECORDS)
    .filter(isPenaltyNotDeletedGas_)
    .map(normalizePenaltyRecordGas_)
    .reverse();
  return jsonOk_('Penalty records loaded.', rows);
}

function handleCreatePenalty_(payload) {
  var ctx = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  return withLock_(function () {
    var riderId = String(payload.RiderID || '').trim().toUpperCase();
    if (!riderId) return jsonErr_('Please select a Rider.');
    var rider = findRowObj_(FLEDX_SHEETS.RIDERS, 'RiderID', riderId);
    if (!rider || String(rider.Is_Deleted || '').toUpperCase() === 'TRUE') {
      return jsonErr_('Rider "' + riderId + '" not found.');
    }
    var amount = roundAedGas_(payload.ProposedAmount !== undefined ? payload.ProposedAmount : (payload.Amount !== undefined ? payload.Amount : payload.FinalAmount));
    if (!isFinite(amount) || amount <= 0) return jsonErr_('Penalty amount must be greater than 0 AED.');
    var reason = String(payload.Reason || '').trim();
    if (!reason) return jsonErr_('Penalty reason is required.');

    var bikeId = String(payload.BikeID || '').trim().toUpperCase();
    var bike = bikeId ? findRowObj_(FLEDX_SHEETS.BIKES, 'BikeID', bikeId) : getActiveBikeForRider_(riderId);
    var now = nowDubai_();
    var penaltyDate = String(payload.PenaltyDate || todayDubai_()).trim().slice(0, 10) || todayDubai_();
    var penId = generateId_('PEN');

    var record = {
      PenaltyID: penId,
      PenaltyDate: penaltyDate,
      Source: String(payload.Source || 'ADMIN_MANUAL').trim().toUpperCase(),
      ReferenceID: String(payload.ReferenceID || '').trim(),
      RiderID: rider.RiderID,
      RiderName: rider.FullName || rider.RiderID,
      BikeID: bike ? String(bike.BikeID || '') : bikeId,
      RegistrationNumber: bike ? String(bike.RegistrationNumber || '') : String(payload.RegistrationNumber || ''),
      ProposedAmount: amount,
      FinalAmount: amount,
      PaidAmount: 0,
      OutstandingBalance: 0,
      PaymentStatus: 'N/A',
      Reason: reason,
      Description: String(payload.Description || '').trim(),
      ApprovalStatus: 'PENDING',
      RejectionReason: '',
      ProposedBy: ctx.admin.AdminEmail || ctx.admin.AdminID,
      ReviewedBy: '',
      ReviewedAt: '',
      PaidAt: '',
      AdminRemarks: String(payload.AdminRemarks || '').trim(),
      CreatedAt: now,
      UpdatedAt: now,
      Is_Deleted: 'FALSE'
    };
    appendRowObj_(FLEDX_SHEETS.PENALTY_RECORDS, record);
    createNotification_(
      rider.RiderID,
      'New Penalty Proposed (Pending Admin Approval)',
      'Penalty ' + penId + ' for ' + amount + ' AED (' + reason + ') was proposed and is awaiting Admin approval.',
      'PENALTY_PROPOSED'
    );
    logActivity_('ADMIN', ctx.admin.AdminID, 'CREATE_PENALTY', 'Proposed ' + penId + ' for ' + rider.RiderID + ': ' + amount + ' AED');
    return jsonOk_('Penalty proposal created with status PENDING ADMIN APPROVAL.', normalizePenaltyRecordGas_(record));
  });
}

function handleReviewPenalty_(payload) {
  var ctx = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  return withLock_(function () {
    var pen = findRowObj_(FLEDX_SHEETS.PENALTY_RECORDS, 'PenaltyID', payload.PenaltyID);
    if (!pen) return jsonErr_('Penalty record not found.');
    var status = String(payload.ApprovalStatus || '').trim().toUpperCase();
    if (['APPROVED', 'REJECTED', 'CANCELLED', 'DISPUTED'].indexOf(status) === -1) {
      return jsonErr_('ApprovalStatus must be APPROVED, REJECTED, CANCELLED, or DISPUTED.');
    }
    var remarks = String(payload.AdminRemarks || '').trim();
    var rejReason = String(payload.RejectionReason || remarks || '').trim();
    if (status === 'REJECTED' && !rejReason) {
      return jsonErr_('Rejection reason is required when rejecting a penalty.');
    }
    var finalAmt = payload.FinalAmount !== undefined && payload.FinalAmount !== ''
      ? roundAedGas_(payload.FinalAmount)
      : roundAedGas_(pen.FinalAmount || pen.ProposedAmount || 0);
    if (!isFinite(finalAmt) || finalAmt < 0) return jsonErr_('Invalid FinalAmount.');

    var now = nowDubai_();
    var updates = {
      ApprovalStatus: status,
      FinalAmount: finalAmt,
      AdminRemarks: remarks || rejReason || String(pen.AdminRemarks || ''),
      ReviewedBy: ctx.admin.AdminEmail || ctx.admin.AdminID,
      ReviewedAt: now,
      UpdatedAt: now
    };
    if (status === 'REJECTED') {
      updates.RejectionReason = rejReason;
      updates.PaidAmount = 0;
      updates.OutstandingBalance = 0;
      updates.PaymentStatus = 'N/A';
    } else if (status === 'CANCELLED') {
      updates.PaidAmount = 0;
      updates.OutstandingBalance = 0;
      updates.PaymentStatus = 'CANCELLED';
    } else {
      updates.RejectionReason = '';
      var curPaid = Math.min(finalAmt, Math.max(0, roundAedGas_(pen.PaidAmount || 0)));
      updates.PaidAmount = curPaid;
      updates.OutstandingBalance = roundAedGas_(Math.max(0, finalAmt - curPaid));
      updates.PaymentStatus = finalAmt > 0 && curPaid >= finalAmt ? 'PAID' : (curPaid > 0 ? 'PARTIALLY_PAID' : 'UNPAID');
    }

    updateRowObj_(FLEDX_SHEETS.PENALTY_RECORDS, pen._rowIndex, updates);
    if (pen.RiderID) {
      if (status === 'APPROVED') {
        createNotification_(pen.RiderID, 'Penalty Approved', 'Penalty ' + pen.PenaltyID + ' of ' + finalAmt + ' AED (' + pen.Reason + ') was approved by Admin.', 'PENALTY_APPROVED');
      } else if (status === 'REJECTED') {
        createNotification_(pen.RiderID, 'Penalty Rejected', 'Penalty ' + pen.PenaltyID + ' (' + pen.Reason + ') was rejected by Admin. Reason: ' + rejReason, 'PENALTY_REJECTED');
      } else if (status === 'CANCELLED') {
        createNotification_(pen.RiderID, 'Penalty Cancelled', 'Penalty ' + pen.PenaltyID + ' (' + pen.Reason + ') was cancelled by Admin.', 'PENALTY_CANCELLED');
      } else if (status === 'DISPUTED') {
        createNotification_(pen.RiderID, 'Penalty Marked Disputed', 'Penalty ' + pen.PenaltyID + ' (' + pen.Reason + ') status updated to DISPUTED by Admin.', 'PENALTY_UPDATED');
      }
    }
    logActivity_('ADMIN', ctx.admin.AdminID, 'REVIEW_PENALTY', pen.PenaltyID + ' -> ' + status);
    var updated = findRowObj_(FLEDX_SHEETS.PENALTY_RECORDS, 'PenaltyID', pen.PenaltyID);
    return jsonOk_('Penalty ' + status.toLowerCase() + '.', normalizePenaltyRecordGas_(updated || pen));
  });
}

function handleRecordPenaltyPayment_(payload) {
  var ctx = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  return withLock_(function () {
    var pen = findRowObj_(FLEDX_SHEETS.PENALTY_RECORDS, 'PenaltyID', payload.PenaltyID);
    if (!pen) return jsonErr_('Penalty record not found.');
    var appStatus = String(pen.ApprovalStatus || 'PENDING').trim().toUpperCase();
    if (['APPROVED', 'DISPUTED'].indexOf(appStatus) === -1) {
      return jsonErr_('Cannot record payment when penalty status is ' + appStatus + '. Approve the penalty first.');
    }
    var finalAmt = roundAedGas_(pen.FinalAmount || pen.ProposedAmount || 0);
    var markFull = payload.MarkFullPaid === true || String(payload.MarkFullPaid || '').toUpperCase() === 'TRUE';
    var newPaid = markFull
      ? finalAmt
      : (payload.PaymentDelta !== undefined
          ? roundAedGas_(Number(pen.PaidAmount || 0) + Number(payload.PaymentDelta || 0))
          : roundAedGas_(payload.PaidAmount || 0));
    if (!isFinite(newPaid) || newPaid < 0) return jsonErr_('Paid amount cannot be negative.');
    if (newPaid > finalAmt) newPaid = finalAmt;
    var outstanding = roundAedGas_(Math.max(0, finalAmt - newPaid));
    var payStatus = finalAmt > 0 && newPaid >= finalAmt ? 'PAID' : (newPaid > 0 ? 'PARTIALLY_PAID' : 'UNPAID');
    var now = nowDubai_();

    var updates = {
      PaidAmount: newPaid,
      OutstandingBalance: outstanding,
      PaymentStatus: payStatus,
      PaidAt: (payStatus === 'PAID' || payStatus === 'PARTIALLY_PAID') ? String(payload.PaidAt || now).trim() : '',
      UpdatedAt: now
    };
    if (payload.AdminRemarks !== undefined) {
      updates.AdminRemarks = String(payload.AdminRemarks).trim();
    }
    updateRowObj_(FLEDX_SHEETS.PENALTY_RECORDS, pen._rowIndex, updates);

    if (pen.RiderID) {
      createNotification_(
        pen.RiderID,
        payStatus === 'PAID' ? 'Penalty Marked Paid' : 'Penalty Payment Updated',
        payStatus === 'PAID'
          ? 'Penalty ' + pen.PenaltyID + ' (' + finalAmt + ' AED · ' + pen.Reason + ') has been marked PAID.'
          : 'Payment recorded on Penalty ' + pen.PenaltyID + ': ' + newPaid + ' AED paid, ' + outstanding + ' AED outstanding.',
        payStatus === 'PAID' ? 'PENALTY_PAID' : 'PENALTY_UPDATED'
      );
    }
    logActivity_('ADMIN', ctx.admin.AdminID, 'PENALTY_PAYMENT', pen.PenaltyID + ' -> ' + payStatus + ' (' + newPaid + '/' + finalAmt + ' AED)');
    var updated = findRowObj_(FLEDX_SHEETS.PENALTY_RECORDS, 'PenaltyID', pen.PenaltyID);
    return jsonOk_('Penalty payment updated.', normalizePenaltyRecordGas_(updated || pen));
  });
}

function handleUpdatePenaltyRecord_(payload) {
  var ctx = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  return withLock_(function () {
    var pen = findRowObj_(FLEDX_SHEETS.PENALTY_RECORDS, 'PenaltyID', payload.PenaltyID);
    if (!pen) return jsonErr_('Penalty record not found.');
    var now = nowDubai_();
    var updates = { UpdatedAt: now };
    if (payload.Reason !== undefined && String(payload.Reason).trim()) updates.Reason = String(payload.Reason).trim();
    if (payload.Description !== undefined) updates.Description = String(payload.Description).trim();
    if (payload.PenaltyDate !== undefined && String(payload.PenaltyDate).trim()) updates.PenaltyDate = String(payload.PenaltyDate).trim().slice(0, 10);
    if (payload.FinalAmount !== undefined && payload.FinalAmount !== '') {
      var amt = roundAedGas_(payload.FinalAmount);
      if (!isFinite(amt) || amt < 0) return jsonErr_('Invalid amount.');
      updates.FinalAmount = amt;
    }
    if (payload.AdminRemarks !== undefined) updates.AdminRemarks = String(payload.AdminRemarks).trim();
    if (payload.ApprovalStatus !== undefined && String(payload.ApprovalStatus).trim()) {
      var nextStatus = String(payload.ApprovalStatus).trim().toUpperCase();
      if (['PENDING', 'APPROVED', 'REJECTED', 'CANCELLED', 'DISPUTED'].indexOf(nextStatus) === -1) {
        return jsonErr_('Invalid penalty status.');
      }
      if (nextStatus === 'REJECTED' && !String(payload.RejectionReason || payload.AdminRemarks || pen.AdminRemarks || '').trim()) {
        return jsonErr_('Rejection reason is required when rejecting a penalty.');
      }
      updates.ApprovalStatus = nextStatus;
      if (nextStatus === 'REJECTED') {
        updates.RejectionReason = String(payload.RejectionReason || payload.AdminRemarks || pen.AdminRemarks || '').trim();
      }
    }
    var merged = {};
    for (var k in pen) merged[k] = pen[k];
    for (var uk in updates) merged[uk] = updates[uk];
    var normalized = normalizePenaltyRecordGas_(merged);
    updates.PaidAmount = normalized.PaidAmount;
    updates.OutstandingBalance = normalized.OutstandingBalance;
    updates.PaymentStatus = normalized.PaymentStatus;
    updateRowObj_(FLEDX_SHEETS.PENALTY_RECORDS, pen._rowIndex, updates);

    if (pen.RiderID) {
      var st = String(merged.ApprovalStatus || '');
      createNotification_(
        pen.RiderID,
        st === 'CANCELLED' ? 'Penalty Cancelled' : 'Penalty Record Updated',
        'Penalty ' + pen.PenaltyID + ' (' + normalized.Reason + ') was updated by Admin. Status: ' + normalized.DisplayStatus + ', Amount: ' + normalized.FinalAmount + ' AED.',
        st === 'CANCELLED' ? 'PENALTY_CANCELLED' : 'PENALTY_UPDATED'
      );
    }
    logActivity_('ADMIN', ctx.admin.AdminID, 'UPDATE_PENALTY', 'Updated ' + pen.PenaltyID);
    return jsonOk_('Penalty record updated.', normalized);
  });
}

function handleGetLiveAssignments_(payload) {
  requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN', 'VIEWER']);
  var tombMap = getActiveTombstoneMapGas_();
  var active = getAllRows_(FLEDX_SHEETS.LIVE_ASSIGNED_BIKES).filter(function (a) {
    return a.AssignmentStatus === 'ACTIVE' &&
      String(a.Is_Deleted || '').trim().toUpperCase() !== 'TRUE' &&
      !isRecordTombstonedGas_(FLEDX_SHEETS.LIVE_ASSIGNED_BIKES, a.AssignmentID, tombMap, 'HARD_DELETE');
  });
  var handovers = getAllRows_(FLEDX_SHEETS.HANDOVER).filter(function (h) {
    return String(h.Is_Deleted || '').trim().toUpperCase() !== 'TRUE' &&
      !isRecordTombstonedGas_(FLEDX_SHEETS.HANDOVER, h.HandoverID, tombMap, 'HARD_DELETE');
  }).reverse();
  var receivings = getAllRows_(FLEDX_SHEETS.RECEIVING).filter(function (r) {
    return String(r.Is_Deleted || '').trim().toUpperCase() !== 'TRUE' &&
      !isRecordTombstonedGas_(FLEDX_SHEETS.RECEIVING, r.ReceivingID, tombMap, 'HARD_DELETE');
  }).reverse();
  return jsonOk_('Live assignments loaded.', {
    active: active,
    handovers: handovers,
    receivings: receivings
  });
}

function handleGetAllDocuments_(payload) {
  requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN', 'VIEWER']);
  var tombMap = getActiveTombstoneMapGas_();
  var docs = getAllRows_(FLEDX_SHEETS.DOCUMENTS).filter(function (d) {
    return String(d.Is_Deleted || '').trim().toUpperCase() !== 'TRUE' &&
      !isRecordTombstonedGas_(FLEDX_SHEETS.DOCUMENTS, d.DocumentID, tombMap, 'HARD_DELETE');
  }).reverse();
  return jsonOk_('Documents loaded.', docs);
}

function handleGetDriveFilesRegistry_(payload) {
  requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN', 'VIEWER']);
  return jsonOk_('Drive file registry loaded.', getAllRows_(FLEDX_SHEETS.DRIVE_FILES).reverse());
}

function handleRunMulkiyaExpiryCheck_(payload) {
  var ctx = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  var res = checkMulkiyaExpiryDaily_();
  logActivity_('ADMIN', ctx.admin.AdminID, 'MULKIYA_EXPIRY_CHECK', 'Checked ' + res.checkedBikes + ' bikes (' + res.notificationsCreated + ' alerts).');
  return jsonOk_('Mulkiya expiry check complete.', res);
}

function handleReplaceDocument_(payload) {
  var ctx = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  return withLock_(function () {
    var targetDocId = String(payload.DocumentID || '').trim();
    var fileName = String(payload.FileName || 'replacement.pdf').trim();
    var mimeType = String(payload.MimeType || '').trim();
    var base64Data = String(payload.Base64Data || '').trim();
    var expiryDate = String(payload.ExpiryDate || '').trim();
    var adminRemarks = String(payload.AdminRemarks || 'Replaced by Admin').trim();
    if (!base64Data || !mimeType) return jsonErr_('Replacement file data and MIME type are required.');

    var oldDoc = targetDocId ? findRowObj_(FLEDX_SHEETS.DOCUMENTS, 'DocumentID', targetDocId) : null;
    var docType = String((oldDoc && oldDoc.DocumentType) || payload.DocumentType || 'MULKIYA').trim().toUpperCase();
    var bikeId = String((oldDoc && oldDoc.BikeID) || payload.BikeID || '').trim().toUpperCase();
    var riderId = String((oldDoc && oldDoc.RiderID) || payload.RiderID || '').trim().toUpperCase();
    if (!oldDoc && !bikeId && !riderId) return jsonErr_('Document, Bike ID, or Rider ID is required.');

    var now = nowDubai_();
    var newDocId = generateId_('DOC');
    var rootProp = docType === 'MULKIYA' ? PROP_KEYS.MULKIYA_FOLDER_ID : PROP_KEYS.DOCS_FOLDER_ID;
    var subFolder = bikeId || riderId || 'GENERAL';
    var uploaded = savePrivateDriveFileWithMeta_(
      rootProp,
      subFolder,
      subFolder + '_' + docType + '_' + fileName,
      mimeType,
      base64Data,
      {
        fileType: docType,
        relatedRecordId: newDocId,
        relatedRiderId: riderId,
        relatedBikeId: bikeId,
        uploadedBy: ctx.admin.AdminEmail,
        documentStatus: 'ACTIVE'
      }
    );

    var allDocs = getAllRows_(FLEDX_SHEETS.DOCUMENTS);
    var prevId = '';
    for (var i = 0; i < allDocs.length; i++) {
      var d = allDocs[i];
      var match = (oldDoc && d.DocumentID === oldDoc.DocumentID) || (docType === 'MULKIYA' && bikeId && String(d.BikeID).toUpperCase() === bikeId && String(d.DocumentType).toUpperCase() === 'MULKIYA' && String(d.IsReplaced || '').toUpperCase() !== 'TRUE');
      if (match) {
        if (!prevId) prevId = d.DocumentID;
        updateRowObj_(FLEDX_SHEETS.DOCUMENTS, d._rowIndex, {
          IsReplaced: 'TRUE',
          Document_Status: 'REPLACED',
          ReplacedAt: now,
          ReplacedBy: ctx.admin.AdminEmail,
          ReplacedByDocID: newDocId
        });
      }
    }

    var nextExpiry = expiryDate || (oldDoc && oldDoc.ExpiryDate) || '';
    var newDoc = {
      DocumentID: newDocId,
      RiderID: riderId,
      BikeID: bikeId,
      DocumentType: docType,
      DriveFileID: uploaded.fileId,
      File_ID: uploaded.fileId,
      Drive_View_Link: uploaded.driveViewLink,
      Drive_Download_Link: uploaded.driveDownloadLink,
      FileName: fileName,
      UploadDate: now,
      ExpiryDate: nextExpiry,
      ReviewStatus: 'APPROVED',
      Document_Status: 'ACTIVE',
      IsReplaced: 'FALSE',
      PreviousDocumentID: prevId || targetDocId || '',
      ReplacedByDocID: '',
      ReplacedBy: '',
      ReplacedAt: '',
      AdminRemarks: adminRemarks,
      ReviewedBy: ctx.admin.AdminEmail,
      ReviewedAt: now
    };
    appendRowObj_(FLEDX_SHEETS.DOCUMENTS, newDoc);

    if (docType === 'MULKIYA' && bikeId) {
      var bike = findRowObj_(FLEDX_SHEETS.BIKES, 'BikeID', bikeId);
      if (bike) {
        var mInfo = computeMulkiyaInfo_(nextExpiry, uploaded.fileId);
        updateRowObj_(FLEDX_SHEETS.BIKES, bike._rowIndex, {
          MulkiyaFileID: uploaded.fileId,
          MulkiyaExpiry: nextExpiry,
          Mulkiya_Expiry_Date: mInfo.Mulkiya_Expiry_Date,
          Mulkiya_Status: mInfo.Mulkiya_Status,
          Days_To_Expiry: mInfo.Days_To_Expiry === null ? '' : mInfo.Days_To_Expiry,
          Mulkiya_Drive_File_ID: uploaded.fileId,
          Mulkiya_View_Link: uploaded.driveViewLink,
          UpdatedAt: now,
          Last_Updated_At: now
        });
      }
    }

    logActivity_('ADMIN', ctx.admin.AdminID, 'REPLACE_DOCUMENT', 'Replaced ' + docType + ' -> ' + newDocId);
    return jsonOk_('Document replaced successfully and previous version preserved in history.', newDoc);
  });
}

function handleReviewDocument_(payload) {
  var ctx = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  var doc = findRowObj_(FLEDX_SHEETS.DOCUMENTS, 'DocumentID', payload.DocumentID);
  if (!doc) return jsonErr_('Document not found.');
  var status = String(payload.ReviewStatus || '').trim();
  if (['APPROVED', 'REJECTED', 'EXPIRED'].indexOf(status) === -1) return jsonErr_('Invalid review status.');
  updateRowObj_(FLEDX_SHEETS.DOCUMENTS, doc._rowIndex, {
    ReviewStatus: status,
    Document_Status: status === 'APPROVED' ? 'ACTIVE' : status,
    AdminRemarks: payload.AdminRemarks || '',
    ReviewedBy: ctx.admin.AdminEmail,
    ReviewedAt: nowDubai_()
  });
  if (doc.RiderID) {
    createNotification_(doc.RiderID, 'Document ' + status, 'Your ' + doc.DocumentType + ' was marked ' + status + '.', 'DOCUMENT_' + status);
  }
  logActivity_('ADMIN', ctx.admin.AdminID, 'REVIEW_DOCUMENT', doc.DocumentID + ' -> ' + status);
  return jsonOk_('Document review saved.', null);
}

function handleGetAllRequests_(payload) {
  requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN', 'VIEWER']);
  return jsonOk_('Requests loaded.', getAllRows_(FLEDX_SHEETS.REQUESTS).reverse());
}

function handleReviewRequest_(payload) {
  var ctx = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  var reqRow = findRowObj_(FLEDX_SHEETS.REQUESTS, 'RequestID', payload.RequestID);
  if (!reqRow) return jsonErr_('Request not found.');
  var status = String(payload.Status || 'APPROVED').trim();
  updateRowObj_(FLEDX_SHEETS.REQUESTS, reqRow._rowIndex, {
    Status: status,
    AdminRemarks: String(payload.AdminRemarks || ''),
    UpdatedAt: nowDubai_()
  });
  createNotification_(reqRow.RiderID, 'Request ' + status, 'Your ' + reqRow.RequestType + ' request is now ' + status + '.', 'REQUEST_UPDATE');
  logActivity_('ADMIN', ctx.admin.AdminID, 'REVIEW_REQUEST', reqRow.RequestID + ' -> ' + status);
  return jsonOk_('Request updated.', null);
}

function handleGetOilBaselines_(payload) {
  requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN', 'VIEWER']);
  return jsonOk_('Oil baseline entries loaded.', getAllRows_(FLEDX_SHEETS.OIL_BASELINE_KM).reverse());
}

function handleAddOilBaseline_(payload) {
  var ctx = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  return withLock_(function () {
    var rawPlate = String(payload.RegistrationNumber || '').trim().toUpperCase();
    var rawBikeId = String(payload.BikeID || '').trim().toUpperCase();
    var oldKm = Number(payload.OldKM);
    var serviceDate = String(payload.ServiceDate || todayDubai_()).slice(0, 10);
    if (!rawPlate && !rawBikeId) return jsonErr_('Bike Number (Registration Number) is required.');
    if (isNaN(oldKm) || oldKm < 0) return jsonErr_('Enter a valid numeric Old KM.');

    var bikes = getAllRows_(FLEDX_SHEETS.BIKES);
    var matchedBike = bikes.filter(function (b) {
      return (rawBikeId && String(b.BikeID).toUpperCase() === rawBikeId) || (rawPlate && normalizePlate_(b.RegistrationNumber) === normalizePlate_(rawPlate));
    })[0];

    var now = nowDubai_();
    var entry = {
      BaselineID: generateId_('BASE'),
      BikeID: matchedBike ? matchedBike.BikeID : rawBikeId,
      RegistrationNumber: matchedBike ? matchedBike.RegistrationNumber : rawPlate,
      OldKM: oldKm,
      ServiceDate: serviceDate,
      Notes: String(payload.Notes || 'Admin added Old KM entry'),
      AddedBy: ctx.admin.AdminEmail,
      CreatedAt: now
    };
    appendRowObj_(FLEDX_SHEETS.OIL_BASELINE_KM, entry);
    if (matchedBike && oldKm > Number(matchedBike.CurrentKM || 0)) {
      updateRowObj_(FLEDX_SHEETS.BIKES, matchedBike._rowIndex, { CurrentKM: oldKm, UpdatedAt: now });
    }
    logActivity_('ADMIN', ctx.admin.AdminID, 'ADD_OIL_BASELINE', 'Added Old KM ' + oldKm + ' for ' + entry.RegistrationNumber);
    return jsonOk_('Old KM entry added.', entry);
  });
}

function handleDeleteOilBaseline_(payload) {
  var ctx = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  var row = findRowObj_(FLEDX_SHEETS.OIL_BASELINE_KM, 'BaselineID', payload.BaselineID);
  if (!row) return jsonErr_('Baseline entry not found.');
  getSpreadsheet_().getSheetByName(FLEDX_SHEETS.OIL_BASELINE_KM).deleteRow(row._rowIndex);
  logActivity_('ADMIN', ctx.admin.AdminID, 'DELETE_OIL_BASELINE', 'Deleted baseline ' + payload.BaselineID);
  return jsonOk_('Baseline entry deleted.', null);
}

function handleGetOilChangeRequests_(payload) {
  requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN', 'VIEWER']);
  return jsonOk_('Oil change requests loaded.', getAllRows_(FLEDX_SHEETS.OIL_CHANGE).map(enrichOilChangeRow_).reverse());
}

function handleGetMechanicAssignments_(payload) {
  requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN', 'VIEWER']);
  return jsonOk_('Mechanic assignments loaded.', getAllRows_(FLEDX_SHEETS.MECHANIC_ASSIGNMENTS).reverse());
}

function handleAdminAssignOilMechanic_(payload) {
  var ctx = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  return withLock_(function () {
    var oilRow = findOilRowById_(payload.Request_ID || payload.RequestID);
    if (!oilRow) return jsonErr_('Oil change request not found.');
    var mechId = String(payload.Mechanic_ID || payload.MechanicID || '').trim().toUpperCase();
    if (!mechId) return jsonErr_('Please select an active Oil Change Mechanic.');

    var wf = mapLegacyOilStatus_(oilRow.Workflow_Status || oilRow.RequestStatus);
    if (['APPROVED_WAITING_MECHANIC', 'MECHANIC_ACCEPTED', 'RETURNED_FOR_CORRECTION'].indexOf(wf) === -1) {
      return jsonErr_('Cannot assign mechanic when request is in status ' + wf + '.');
    }
    var mech = findMechanicById_(mechId);
    if (!mech) return jsonErr_('Mechanic "' + mechId + '" not found.');
    if (String(mech.Status || '').toUpperCase() !== 'APPROVED' || String(mech.IsActive || 'TRUE').toUpperCase() === 'FALSE') {
      return jsonErr_('Mechanic "' + mechId + '" is not active.');
    }
    if (String(mech.Role || '').toUpperCase() !== 'OIL_CHANGE_MECHANIC') {
      return jsonErr_('Mechanic "' + mechId + '" does not have the OIL_CHANGE_MECHANIC role.');
    }

    var now = nowDubai_();
    var adminId = ctx.admin.AdminEmail || ctx.admin.AdminID;
    var reqId = oilRow.Request_ID || oilRow.RequestID;
    updateRowObj_(FLEDX_SHEETS.OIL_CHANGE, oilRow._rowIndex, {
      Mechanic_ID: mechId,
      Mechanic_Name: mech.FullName || mechId,
      Mechanic_Assigned_Date: now,
      Updated_At: now
    });
    var assignment = upsertOilMechanicAssignment_({
      requestId: reqId,
      bikeId: oilRow.Bike_ID || oilRow.BikeID || '',
      registrationNumber: oilRow.Registration_Number || oilRow.RegistrationNumber || '',
      riderId: oilRow.Rider_ID || oilRow.RiderID || '',
      mechId: mechId,
      mechName: mech.FullName || mechId,
      assignedBy: adminId,
      assignmentStatus: 'ASSIGNED',
      notes: String(payload.Notes || '').trim()
    });
    createNotification_(mechId, 'New Oil Change Job Assigned', 'Bike ' + (oilRow.Registration_Number || oilRow.Bike_ID) + ' · Request ' + reqId + ' assigned to you.', 'OIL_JOB_ASSIGNED');
    createNotification_(String(oilRow.Rider_ID || oilRow.RiderID), 'Oil Change Mechanic Assigned', 'Mechanic ' + mech.FullName + ' (' + mechId + ') was assigned to your oil change request (' + reqId + ').', 'OIL_MECHANIC_ASSIGNED');
    logActivity_('ADMIN', ctx.admin.AdminID, 'OIL_ASSIGN_MECHANIC', 'Assigned ' + reqId + ' to ' + mechId);
    return jsonOk_('Assigned request ' + reqId + ' to ' + mech.FullName + ' (' + mechId + ').', {
      oilRow: enrichOilChangeRow_(findOilRowById_(reqId)),
      assignment: assignment
    });
  });
}

function handleAdminReviewOilRequest_(payload) {
  var ctx = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  return withLock_(function () {
    var oilRow = findOilRowById_(payload.Request_ID || payload.RequestID);
    if (!oilRow) return jsonErr_('Oil change request not found.');
    var wf = mapLegacyOilStatus_(oilRow.Workflow_Status || oilRow.RequestStatus);
    if (wf !== 'PENDING_ADMIN_APPROVAL') return jsonErr_('Request is already in status ' + wf + '.');

    var decision = String(payload.Decision || '').trim().toUpperCase();
    var now = nowDubai_();
    var adminId = ctx.admin.AdminEmail || ctx.admin.AdminID;
    var reqId = oilRow.Request_ID || oilRow.RequestID;

    if (decision === 'ACCEPT') {
      var requestedMechId = String(payload.Mechanic_ID || payload.MechanicID || '').trim().toUpperCase();
      var assignedMech = null;
      if (requestedMechId) {
        assignedMech = findMechanicById_(requestedMechId);
        if (!assignedMech) return jsonErr_('Assigned mechanic "' + requestedMechId + '" not found.');
        if (String(assignedMech.Status || '').toUpperCase() !== 'APPROVED' || String(assignedMech.IsActive || 'TRUE').toUpperCase() === 'FALSE') {
          return jsonErr_('Mechanic "' + requestedMechId + '" is not active.');
        }
        if (String(assignedMech.Role || '').toUpperCase() !== 'OIL_CHANGE_MECHANIC') {
          return jsonErr_('Mechanic "' + requestedMechId + '" does not have the OIL_CHANGE_MECHANIC role.');
        }
      }

      var upd = {
        Admin_Status: 'APPROVED',
        Admin_ID: adminId,
        Admin_Approval_Date: now,
        Rejection_Reason: '',
        Workflow_Status: 'APPROVED_WAITING_MECHANIC',
        Updated_At: now
      };
      if (assignedMech) {
        upd.Mechanic_ID = String(assignedMech.MechanicID).toUpperCase();
        upd.Mechanic_Name = assignedMech.FullName || upd.Mechanic_ID;
        upd.Mechanic_Assigned_Date = now;
      }
      updateRowObj_(FLEDX_SHEETS.OIL_CHANGE, oilRow._rowIndex, upd);

      if (assignedMech) {
        var mId = String(assignedMech.MechanicID).toUpperCase();
        upsertOilMechanicAssignment_({
          requestId: reqId,
          bikeId: oilRow.Bike_ID || oilRow.BikeID || '',
          registrationNumber: oilRow.Registration_Number || oilRow.RegistrationNumber || '',
          riderId: oilRow.Rider_ID || oilRow.RiderID || '',
          mechId: mId,
          mechName: assignedMech.FullName || mId,
          assignedBy: adminId,
          assignmentStatus: 'ASSIGNED',
          notes: 'Assigned on Stage 1 approval'
        });
        createNotification_(mId, 'New Oil Change Job Assigned', 'Bike ' + (oilRow.Registration_Number || oilRow.Bike_ID) + ' · Request ' + reqId + ' assigned to you.', 'OIL_JOB_ASSIGNED');
      }

      createNotification_(
        String(oilRow.Rider_ID || oilRow.RiderID),
        'Oil Change Request Approved',
        assignedMech
          ? 'Your oil change request (' + reqId + ') was approved and assigned to Oil Mechanic ' + assignedMech.FullName + '.'
          : 'Your oil change request (' + reqId + ') was approved by Admin and is awaiting mechanic assignment.',
        'OIL_APPROVED_WAITING_MECHANIC'
      );
      logActivity_('ADMIN', ctx.admin.AdminID, 'OIL_STAGE1_ACCEPT', 'Accepted ' + reqId + ' -> APPROVED_WAITING_MECHANIC');
      return jsonOk_(
        assignedMech ? ('Oil change request approved and assigned to ' + assignedMech.FullName + '.') : 'Oil change request approved. Select an active Oil Change Mechanic to assign.',
        enrichOilChangeRow_(findOilRowById_(reqId))
      );
    }

    if (decision === 'REJECT') {
      var reason = String(payload.Rejection_Reason || payload.RejectionReason || payload.AdminRemarks || '').trim();
      if (!reason) return jsonErr_('Rejection reason is required.');
      updateRowObj_(FLEDX_SHEETS.OIL_CHANGE, oilRow._rowIndex, {
        Admin_Status: 'REJECTED',
        Admin_ID: adminId,
        Admin_Approval_Date: now,
        Rejection_Reason: reason,
        Workflow_Status: 'REJECTED',
        Updated_At: now
      });
      createNotification_(String(oilRow.Rider_ID || oilRow.RiderID), 'Oil Change Request Rejected', 'Your oil change request (' + reqId + ') was rejected: ' + reason, 'OIL_REJECTED');
      logActivity_('ADMIN', ctx.admin.AdminID, 'OIL_STAGE1_REJECT', 'Rejected ' + reqId + ': ' + reason);
      return jsonOk_('Oil change request rejected.', enrichOilChangeRow_(findOilRowById_(reqId)));
    }

    return jsonErr_('Decision must be ACCEPT or REJECT.');
  });
}

function handleAdminVerifyOilCompletion_(payload) {
  var ctx = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  return withLock_(function () {
    var oilRow = findOilRowById_(payload.Request_ID || payload.RequestID);
    if (!oilRow) return jsonErr_('Oil change request not found.');
    var wf = mapLegacyOilStatus_(oilRow.Workflow_Status || oilRow.RequestStatus);
    if (wf !== 'COMPLETED_PENDING_ADMIN_VERIFICATION') {
      return jsonErr_('Cannot verify completion from status ' + wf + '.');
    }

    var decision = String(payload.Decision || '').trim().toUpperCase();
    var now = nowDubai_();
    var adminId = ctx.admin.AdminEmail || ctx.admin.AdminID;
    var reqId = oilRow.Request_ID || oilRow.RequestID;

    if (decision === 'APPROVE') {
      var actualKm = Number(oilRow.Actual_Service_KM || oilRow.Submitted_Current_KM || oilRow.SubmittedKM || 0);
      var serviceDate = String(oilRow.Service_Completion_Date || todayDubai_()).slice(0, 10);
      var invoiceNo = String(oilRow.Invoice_Number || oilRow.InvoiceNumber || ('INV-' + Utilities.formatDate(new Date(), 'Asia/Dubai', 'yyyyMMdd') + '-' + Math.floor(1000 + Math.random() * 9000)));
      updateRowObj_(FLEDX_SHEETS.OIL_CHANGE, oilRow._rowIndex, {
        Final_Admin_Status: 'APPROVED',
        Final_Admin_ID: adminId,
        Final_Approval_Date: now,
        Final_Rejection_Reason: '',
        Workflow_Status: 'COMPLETED',
        Invoice_Number: invoiceNo,
        Updated_At: now
      });
      var invRec = findRowObj_(FLEDX_SHEETS.OIL_CHANGE_INVOICES, 'Request_ID', reqId);
      if (invRec) {
        updateRowObj_(FLEDX_SHEETS.OIL_CHANGE_INVOICES, invRec._rowIndex, {
          Invoice_Status: 'APPROVED',
          Verified_By: adminId,
          Verified_At: now,
          Updated_At: now
        });
      }
      var usageRows = getAllRows_(FLEDX_SHEETS.OIL_CHANGE_PART_USAGE);
      for (var ui = 0; ui < usageRows.length; ui++) {
        if (String(usageRows[ui].Request_ID || '').trim() === String(reqId)) {
          updateRowObj_(FLEDX_SHEETS.OIL_CHANGE_PART_USAGE, usageRows[ui]._rowIndex, { Is_Approved_Item: 'TRUE' });
        }
      }
      if (oilRow.Mechanic_ID) {
        upsertOilMechanicAssignment_({
          requestId: reqId,
          bikeId: oilRow.Bike_ID || oilRow.BikeID || '',
          registrationNumber: oilRow.Registration_Number || oilRow.RegistrationNumber || '',
          riderId: oilRow.Rider_ID || oilRow.RiderID || '',
          mechId: String(oilRow.Mechanic_ID).toUpperCase(),
          mechName: oilRow.Mechanic_Name || oilRow.Mechanic_ID,
          assignedBy: adminId,
          assignmentStatus: 'COMPLETED'
        });
      }
      var bike = findRowObj_(FLEDX_SHEETS.BIKES, 'BikeID', oilRow.Bike_ID || oilRow.BikeID);
      if (bike) {
        if (actualKm > Number(bike.CurrentKM || 0)) {
          updateRowObj_(FLEDX_SHEETS.BIKES, bike._rowIndex, { CurrentKM: actualKm, UpdatedAt: now });
        }
        appendRowObj_(FLEDX_SHEETS.OIL_BASELINE_KM, {
          BaselineID: generateId_('BASE'),
          BikeID: bike.BikeID,
          RegistrationNumber: bike.RegistrationNumber,
          OldKM: actualKm,
          ServiceDate: serviceDate,
          Notes: 'Final verified oil change (' + reqId + ' · ' + (oilRow.Oil_Type || 'Oil Service') + ')',
          AddedBy: adminId,
          CreatedAt: now
        });
      }
      createNotification_(String(oilRow.Rider_ID || oilRow.RiderID), 'Oil Change Completed & Verified', 'Final Admin verification completed for ' + reqId + '. Last Approved Service KM updated to ' + actualKm + ' KM.', 'OIL_COMPLETED');
      if (oilRow.Mechanic_ID) {
        createNotification_(String(oilRow.Mechanic_ID).toUpperCase(), 'Oil Service Verified', 'Admin verified your completed oil service (' + reqId + ') at ' + actualKm + ' KM.', 'OIL_COMPLETED');
      }
      logActivity_('ADMIN', ctx.admin.AdminID, 'OIL_FINAL_APPROVE', 'Verified ' + reqId + ' at ' + actualKm + ' KM');
      return jsonOk_('Service completion verified. Last Approved KM updated to ' + actualKm + ' KM.', { oilRow: enrichOilChangeRow_(findOilRowById_(reqId)) });
    }

    if (decision === 'REJECT') {
      var reason = String(payload.Final_Rejection_Reason || payload.FinalRejectionReason || payload.RejectionReason || '').trim();
      if (!reason) return jsonErr_('Rejection reason is required.');
      updateRowObj_(FLEDX_SHEETS.OIL_CHANGE, oilRow._rowIndex, {
        Final_Admin_Status: 'REJECTED',
        Final_Admin_ID: adminId,
        Final_Approval_Date: now,
        Final_Rejection_Reason: reason,
        Workflow_Status: 'RETURNED_FOR_CORRECTION',
        Updated_At: now
      });
      var rejInv = findRowObj_(FLEDX_SHEETS.OIL_CHANGE_INVOICES, 'Request_ID', reqId);
      if (rejInv) {
        updateRowObj_(FLEDX_SHEETS.OIL_CHANGE_INVOICES, rejInv._rowIndex, {
          Invoice_Status: 'RETURNED_FOR_CORRECTION',
          Remarks: reason,
          Updated_At: now
        });
      }
      if (oilRow.Mechanic_ID) {
        upsertOilMechanicAssignment_({
          requestId: reqId,
          bikeId: oilRow.Bike_ID || oilRow.BikeID || '',
          registrationNumber: oilRow.Registration_Number || oilRow.RegistrationNumber || '',
          riderId: oilRow.Rider_ID || oilRow.RiderID || '',
          mechId: String(oilRow.Mechanic_ID).toUpperCase(),
          mechName: oilRow.Mechanic_Name || oilRow.Mechanic_ID,
          assignedBy: adminId,
          assignmentStatus: 'RETURNED',
          notes: reason
        });
        createNotification_(String(oilRow.Mechanic_ID).toUpperCase(), 'Oil Service Returned for Correction', 'Request ' + reqId + ' returned by Admin: ' + reason, 'OIL_RETURNED_FOR_CORRECTION');
      }
      createNotification_(String(oilRow.Rider_ID || oilRow.RiderID), 'Oil Service Under Correction', 'Your oil change (' + reqId + ') was returned to workshop for correction: ' + reason, 'OIL_RETURNED_FOR_CORRECTION');
      logActivity_('ADMIN', ctx.admin.AdminID, 'OIL_FINAL_REJECT', 'Returned ' + reqId + ': ' + reason);
      return jsonOk_('Oil service returned to mechanic for correction.', { oilRow: enrichOilChangeRow_(findOilRowById_(reqId)) });
    }

    return jsonErr_('Decision must be APPROVE or REJECT.');
  });
}

function handleApproveOilChange_(payload) {
  payload.Decision = 'ACCEPT';
  return handleAdminReviewOilRequest_(payload);
}

function handleRejectOilChange_(payload) {
  payload.Decision = 'REJECT';
  payload.Rejection_Reason = payload.Rejection_Reason || payload.RejectionReason || payload.AdminRemarks || 'Rejected by Admin';
  return handleAdminReviewOilRequest_(payload);
}

function handleGetAllConversations_(payload) {
  requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN', 'VIEWER']);
  var msgs = getAllRows_(FLEDX_SHEETS.CHAT_MESSAGES);
  var riders = getAllRows_(FLEDX_SHEETS.RIDERS);
  var convs = {};
  var riderMap = {};
  for (var i = 0; i < riders.length; i++) {
    var r = riders[i];
    var rId = String(r.RiderID || '').trim().toUpperCase();
    if (!rId) continue;
    riderMap[rId] = r.FullName || rId;
    if (String(r.Is_Deleted || '').toUpperCase() !== 'TRUE') {
      convs[rId] = {
        RiderID: rId,
        RiderName: r.FullName || rId,
        unreadCount: 0,
        lastMessageText: '',
        lastSentAt: '',
        lastSenderType: '',
        messages: []
      };
    }
  }

  for (var j = 0; j < msgs.length; j++) {
    var m = msgs[j];
    var mRid = String(m.RiderID || '').trim().toUpperCase();
    if (!mRid) continue;
    if (!convs[mRid]) {
      convs[mRid] = {
        RiderID: mRid,
        RiderName: riderMap[mRid] || mRid,
        unreadCount: 0,
        lastMessageText: '',
        lastSentAt: '',
        lastSenderType: '',
        messages: []
      };
    }
    convs[mRid].messages.push(m);
    if (String(m.SenderType || '').toUpperCase() === 'RIDER' && String(m.IsRead).toUpperCase() !== 'TRUE') {
      convs[mRid].unreadCount++;
    }
  }

  var list = Object.keys(convs).map(function (k) {
    var c = convs[k];
    c.messages.sort(function (a, b) {
      return String(a.SentAt || '').localeCompare(String(b.SentAt || ''));
    });
    if (c.messages.length > 0) {
      var last = c.messages[c.messages.length - 1];
      c.lastMessageText = String(last.MessageText || (last.AttachmentFileID ? '[Attachment]' : '')).trim();
      c.lastSentAt = String(last.SentAt || '').trim();
      c.lastSenderType = String(last.SenderType || '').trim().toUpperCase();
    }
    return c;
  });

  list.sort(function (a, b) {
    var au = a.unreadCount > 0 ? 1 : 0;
    var bu = b.unreadCount > 0 ? 1 : 0;
    if (au !== bu) return bu - au;
    if (a.lastSentAt !== b.lastSentAt) {
      if (!a.lastSentAt) return 1;
      if (!b.lastSentAt) return -1;
      return String(b.lastSentAt).localeCompare(String(a.lastSentAt));
    }
    return String(a.RiderName || a.RiderID).localeCompare(String(b.RiderName || b.RiderID));
  });

  return jsonOk_('Conversations loaded.', list);
}

function handleMarkAdminConversationRead_(payload) {
  requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  var riderId = String(payload.RiderID || '').trim().toUpperCase();
  if (!riderId) return jsonOk_('Marked read.', null);
  var rows = getAllRows_(FLEDX_SHEETS.CHAT_MESSAGES);
  for (var i = 0; i < rows.length; i++) {
    if (
      String(rows[i].RiderID || '').trim().toUpperCase() === riderId &&
      String(rows[i].SenderType || '').toUpperCase() === 'RIDER' &&
      String(rows[i].IsRead).toUpperCase() !== 'TRUE'
    ) {
      updateRowObj_(FLEDX_SHEETS.CHAT_MESSAGES, rows[i]._rowIndex, { IsRead: 'TRUE' });
    }
  }
  return jsonOk_('Marked read.', null);
}

function handleSendAdminMessage_(payload) {
  var ctx = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  var riderId = String(payload.RiderID || '').trim().toUpperCase();
  if (!riderId) return jsonErr_('Please select a rider.');
  var text = String(payload.MessageText || '').trim();
  var fileId = '';
  var attachType = '';

  if (payload.Base64Data && payload.MimeType) {
    var cleanB64 = String(payload.Base64Data);
    if (cleanB64.indexOf(',') !== -1) cleanB64 = cleanB64.split(',')[1];
    fileId = savePrivateDriveFile_(
      PROP_KEYS.CHAT_FOLDER_ID,
      riderId,
      riderId + '_ADMIN_' + (payload.FileName || 'photo.jpg'),
      payload.MimeType,
      cleanB64
    );
    attachType = payload.MimeType;
  }
  if (!text && !fileId) return jsonErr_('Message text or attachment required.');

  var now = nowDubai_();
  var msgRecord = {
    MessageID: generateId_('MSG'),
    ConversationID: 'CONV-' + riderId,
    RiderID: riderId,
    SenderType: 'ADMIN',
    MessageText: text,
    AttachmentFileID: fileId,
    AttachmentType: attachType,
    SentAt: now,
    IsRead: 'FALSE',
    MessageType: 'TEXT',
    Latitude: '',
    Longitude: '',
    Address: '',
    GoogleMapsUrl: ''
  };
  appendRowObj_(FLEDX_SHEETS.CHAT_MESSAGES, msgRecord);
  createNotification_(riderId, 'New Support Message', text || 'Admin sent an attachment.', 'ADMIN_CHAT');
  return jsonOk_('Reply sent.', msgRecord);
}

function handleGetActivityLogs_(payload) {
  requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN', 'VIEWER']);
  return jsonOk_('Activity logs loaded.', getAllRows_(FLEDX_SHEETS.ACTIVITY_LOGS).slice(-200).reverse());
}

function handleManageDropdowns_(payload) {
  var ctx = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  var map = {
    projects: { sheet: FLEDX_SHEETS.PROJECTS, idCol: 'ProjectID', nameCol: 'ProjectName', prefix: 'PRJ-' },
    bikeBrands: { sheet: FLEDX_SHEETS.BIKE_BRANDS, idCol: 'BrandID', nameCol: 'BrandName', prefix: 'BRD-' },
    bikeOwners: { sheet: FLEDX_SHEETS.BIKE_OWNERS, idCol: 'OwnerID', nameCol: 'OwnerName', prefix: 'OWN-' },
    workLocations: { sheet: FLEDX_SHEETS.WORK_LOCATIONS, idCol: 'LocationID', nameCol: 'LocationName', prefix: 'LOC-' }
  };
  var meta = map[payload.Category];
  if (!meta) return jsonErr_('Invalid dropdown category.');

  if (payload.Operation === 'LIST') {
    return jsonOk_('Dropdown items loaded.', getAllRows_(meta.sheet));
  }
  if (payload.Operation === 'ADD') {
    var rowObj = {};
    rowObj[meta.idCol] = generateId_(meta.prefix.replace('-', ''));
    rowObj[meta.nameCol] = String(payload.Value || '').trim();
    rowObj.IsActive = 'TRUE';
    appendRowObj_(meta.sheet, rowObj);
    logActivity_('ADMIN', ctx.admin.AdminID, 'DROPDOWN_ADD', 'Added ' + payload.Value + ' to ' + payload.Category);
    return jsonOk_('Dropdown item added.', rowObj);
  }
  if (payload.Operation === 'TOGGLE' || payload.Operation === 'EDIT') {
    var item = findRowObj_(meta.sheet, meta.idCol, payload.ItemID);
    if (!item) return jsonErr_('Item not found.');
    var upd = {};
    if (payload.Value !== undefined) upd[meta.nameCol] = String(payload.Value).trim();
    if (payload.IsActive !== undefined) upd.IsActive = String(payload.IsActive).toUpperCase();
    updateRowObj_(meta.sheet, item._rowIndex, upd);
    return jsonOk_('Dropdown item updated.', null);
  }
  return jsonErr_('Unknown dropdown operation.');
}

function handleGetAdminUsers_(payload) {
  requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN', 'VIEWER']);
  var users = getAllRows_(FLEDX_SHEETS.ADMIN_USERS).map(function (u) {
    var copy = {};
    var keys = Object.keys(u);
    for (var i = 0; i < keys.length; i++) {
      if (keys[i] !== 'PasswordHash' && keys[i] !== 'PINHash' && keys[i] !== '_rowIndex') {
        copy[keys[i]] = u[keys[i]];
      }
    }
    copy.HasPIN = Boolean(u.PINHash && String(u.PINHash).indexOf('$') !== -1);
    return copy;
  });
  return jsonOk_('Admin users loaded.', users);
}

function handleManageAdminUser_(payload) {
  var ctx = requireAdminSession_(payload, ['SUPER_ADMIN']);
  var op = String(payload.Operation || 'ADD').toUpperCase();
  if (op === 'ADD') {
    var email = String(payload.AdminEmail || '').trim().toLowerCase();
    var name = String(payload.AdminName || '').trim();
    var password = String(payload.Password || '').trim();
    var pin = String(payload.PIN || '1234').trim();
    var role = String(payload.Role || 'ADMIN').toUpperCase();
    if (!email || !name || !password) return jsonErr_('Name, Email, and Password are required.');
    if (!/^\d{4}$/.test(pin)) return jsonErr_('Admin PIN must be a 4-digit number.');
    if (findRowObj_(FLEDX_SHEETS.ADMIN_USERS, 'AdminEmail', email)) return jsonErr_('Admin email already exists.');
    var created = {
      AdminID: generateId_('ADM'),
      AdminName: name,
      AdminEmail: email,
      PasswordHash: hashSecret_(password),
      PINHash: hashSecret_(pin),
      Role: role,
      IsActive: 'TRUE',
      CreatedAt: nowDubai_()
    };
    appendRowObj_(FLEDX_SHEETS.ADMIN_USERS, created);
    logActivity_('ADMIN', ctx.admin.AdminID, 'ADD_ADMIN_USER', 'Created ' + role + ' ' + email);
    return jsonOk_('Admin user created.', {
      AdminID: created.AdminID,
      AdminName: created.AdminName,
      AdminEmail: created.AdminEmail,
      Role: created.Role,
      IsActive: created.IsActive,
      HasPIN: true,
      CreatedAt: created.CreatedAt
    });
  }
  if (op === 'RESET_PIN') {
    var targetPinUser = findRowObj_(FLEDX_SHEETS.ADMIN_USERS, 'AdminID', payload.AdminID);
    if (!targetPinUser) return jsonErr_('Admin user not found.');
    var newPin = String(payload.PIN || '').trim();
    if (!/^\d{4}$/.test(newPin)) return jsonErr_('New Admin PIN must be a 4-digit number.');
    updateRowObj_(FLEDX_SHEETS.ADMIN_USERS, targetPinUser._rowIndex, { PINHash: hashSecret_(newPin) });
    logActivity_('ADMIN', ctx.admin.AdminID, 'RESET_ADMIN_PIN', 'Reset 4-digit PIN for ' + targetPinUser.AdminEmail);
    return jsonOk_('4-digit Admin PIN updated.', null);
  }
  if (op === 'TOGGLE') {
    var target = findRowObj_(FLEDX_SHEETS.ADMIN_USERS, 'AdminID', payload.AdminID);
    if (!target) return jsonErr_('Admin user not found.');
    var next = String(target.IsActive).toUpperCase() === 'TRUE' ? 'FALSE' : 'TRUE';
    updateRowObj_(FLEDX_SHEETS.ADMIN_USERS, target._rowIndex, { IsActive: next });
    if (next === 'FALSE') {
      purgeSubjectSessions_(target.AdminID, ctx.admin.AdminEmail, 'Admin account deactivated');
    }
    logActivity_('ADMIN', ctx.admin.AdminID, 'TOGGLE_ADMIN_USER', target.AdminEmail + ' -> ' + next);
    return jsonOk_('Admin status updated.', null);
  }
  return jsonErr_('Invalid admin operation.');
}

function handleGetSettings_(payload) {
  requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN', 'VIEWER']);
  return jsonOk_('Settings loaded.', getAllRows_(FLEDX_SHEETS.SETTINGS));
}

function handleUpdateSettings_(payload) {
  var ctx = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  var updates = Array.isArray(payload.settings) ? payload.settings : [{ SettingKey: payload.SettingKey, SettingValue: payload.SettingValue }];
  for (var i = 0; i < updates.length; i++) {
    var item = updates[i];
    if (!item || !item.SettingKey) continue;
    var row = findRowObj_(FLEDX_SHEETS.SETTINGS, 'SettingKey', item.SettingKey);
    if (row) updateRowObj_(FLEDX_SHEETS.SETTINGS, row._rowIndex, { SettingValue: String(item.SettingValue || '') });
  }
  logActivity_('ADMIN', ctx.admin.AdminID, 'UPDATE_SETTINGS', 'Updated system settings.');
  return jsonOk_('Settings saved.', getAllRows_(FLEDX_SHEETS.SETTINGS));
}

function handleTestConnection_(payload) {
  var email = String(payload.AdminEmail || '').trim().toLowerCase();
  var password = String(payload.Password || '').trim();
  if (email && password) {
    var admin = findRowObj_(FLEDX_SHEETS.ADMIN_USERS, 'AdminEmail', email);
    if (!admin || String(admin.IsActive).toUpperCase() !== 'TRUE' || !verifySecret_(password, admin.PasswordHash)) {
      return jsonErr_('Invalid Apps Script Admin email or password.');
    }
  } else {
    requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN', 'VIEWER']);
  }

  var ss = getSpreadsheet_();
  var requiredTabs = Array.isArray(payload.requiredTabs) && payload.requiredTabs.length > 0
    ? payload.requiredTabs
    : Object.keys(FLEDX_HEADERS);
  var missingTabs = [];
  var missingColumnsByTab = {};
  for (var i = 0; i < requiredTabs.length; i++) {
    var tabName = requiredTabs[i];
    var sh = ss.getSheetByName(tabName);
    if (!sh) {
      missingTabs.push(tabName);
      continue;
    }
    var reqHeaders = FLEDX_HEADERS[tabName] || [];
    if (reqHeaders.length > 0) {
      var lc = sh.getLastColumn();
      var row1 = lc > 0 ? sh.getRange(1, 1, 1, lc).getValues()[0].map(function (c) { return String(c || '').trim(); }) : [];
      var row1Set = {};
      for (var rIdx = 0; rIdx < row1.length; rIdx++) {
        if (row1[rIdx]) row1Set[row1[rIdx]] = true;
      }
      var missingCols = [];
      for (var cIdx = 0; cIdx < reqHeaders.length; cIdx++) {
        if (!row1Set[reqHeaders[cIdx]]) missingCols.push(reqHeaders[cIdx]);
      }
      if (missingCols.length > 0) {
        missingColumnsByTab[tabName] = missingCols;
      }
    }
  }

  var ridersSheet = ss.getSheetByName(FLEDX_SHEETS.RIDERS);
  var bikesSheet = ss.getSheetByName(FLEDX_SHEETS.BIKES);
  var settingsSheet = ss.getSheetByName(FLEDX_SHEETS.SETTINGS);
  var readOk = Boolean(settingsSheet || ridersSheet || bikesSheet);
  var ridersCount = ridersSheet ? Math.max(0, ridersSheet.getLastRow() - 1) : 0;
  var bikesCount = bikesSheet ? Math.max(0, bikesSheet.getLastRow() - 1) : 0;

  var writeOk = false;
  if (settingsSheet) {
    var now = nowDubai_();
    try {
      settingsSheet.getRange(2, 2, Math.max(settingsSheet.getLastRow(), 200), 1).setNumberFormat('@');
    } catch (fmtErr) {}
    var existing = findRowObj_(FLEDX_SHEETS.SETTINGS, 'SettingKey', 'LAST_CONNECTION_TEST');
    if (existing) {
      try {
        settingsSheet.getRange(existing._rowIndex, 2).setNumberFormat('@');
      } catch (fmtCellErr) {}
      updateRowObj_(FLEDX_SHEETS.SETTINGS, existing._rowIndex, { SettingValue: now });
    } else {
      appendRowObj_(FLEDX_SHEETS.SETTINGS, {
        SettingKey: 'LAST_CONNECTION_TEST',
        SettingValue: now,
        Description: 'Timestamp of last verified Google Sheets connection test'
      });
    }
    SpreadsheetApp.flush();
    var readBack = findRowObj_(FLEDX_SHEETS.SETTINGS, 'SettingKey', 'LAST_CONNECTION_TEST');
    var rbVal = '';
    if (readBack && readBack.SettingValue !== undefined && readBack.SettingValue !== null) {
      if (Object.prototype.toString.call(readBack.SettingValue) === '[object Date]' && !isNaN(readBack.SettingValue.getTime())) {
        var tz = ss.getSpreadsheetTimeZone() || 'Asia/Dubai';
        rbVal = Utilities.formatDate(readBack.SettingValue, tz, 'yyyy-MM-dd HH:mm:ss');
      } else {
        rbVal = String(readBack.SettingValue).trim();
      }
    }
    writeOk = Boolean(readBack && (rbVal === now || rbVal === "'" + now));
  }

  var rootFolderId = getProp_(PROP_KEYS.ROOT_FOLDER_ID) || String(payload.rootFolderId || '').trim();
  var driveOk = false;
  if (rootFolderId) {
    try {
      var rf = DriveApp.getFolderById(rootFolderId);
      driveOk = !rf.isTrashed();
      if (driveOk && !getProp_(PROP_KEYS.ROOT_FOLDER_ID)) {
        setProp_(PROP_KEYS.ROOT_FOLDER_ID, rootFolderId);
      }
    } catch (e) {
      driveOk = false;
    }
  }

  return jsonOk_('Google Sheets & Drive connection test complete.', {
    spreadsheetId: ss.getId(),
    spreadsheetName: ss.getName(),
    spreadsheetUrl: ss.getUrl(),
    tabsCount: ss.getSheets().length,
    missingTabs: missingTabs,
    missingColumnsByTab: missingColumnsByTab,
    readOk: readOk,
    ridersCount: ridersCount,
    bikesCount: bikesCount,
    writeOk: writeOk,
    driveOk: driveOk,
    rootFolderId: rootFolderId
  });
}

function getSoftDeleteModuleMeta_(moduleName) {
  var map = {
    Riders: { sheet: FLEDX_SHEETS.RIDERS, idCol: 'RiderID', labelCol: 'FullName' },
    Rider_Sessions: { sheet: FLEDX_SHEETS.RIDER_SESSIONS, idCol: 'Session_ID', labelCol: 'Rider_ID' },
    Admin_Users: { sheet: FLEDX_SHEETS.ADMIN_USERS, idCol: 'AdminID', labelCol: 'AdminEmail' },
    Bikes: { sheet: FLEDX_SHEETS.BIKES, idCol: 'BikeID', labelCol: 'RegistrationNumber' },
    Handover: { sheet: FLEDX_SHEETS.HANDOVER, idCol: 'HandoverID', labelCol: 'RegistrationNumber' },
    Receiving: { sheet: FLEDX_SHEETS.RECEIVING, idCol: 'ReceivingID', labelCol: 'RegistrationNumber' },
    Live_Assigned_Bikes: { sheet: FLEDX_SHEETS.LIVE_ASSIGNED_BIKES, idCol: 'AssignmentID', labelCol: 'RegistrationNumber' },
    Bike_Inspections: { sheet: FLEDX_SHEETS.BIKE_INSPECTIONS, idCol: 'InspectionID', labelCol: 'RegistrationNumber' },
    Maintenance_History: { sheet: FLEDX_SHEETS.MAINTENANCE_HISTORY, idCol: 'MaintenanceID', labelCol: 'IssueSummary' },
    Mechanics: { sheet: FLEDX_SHEETS.MECHANICS, idCol: 'MechanicID', labelCol: 'FullName' },
    Mechanic_Jobs: { sheet: FLEDX_SHEETS.MECHANIC_JOBS, idCol: 'JobID', labelCol: 'RegistrationNumber' },
    Mechanic_Attendance: { sheet: FLEDX_SHEETS.MECHANIC_ATTENDANCE, idCol: 'AttendanceID', labelCol: 'MechanicName' },
    Mechanic_Overtime: { sheet: FLEDX_SHEETS.MECHANIC_OVERTIME, idCol: 'OvertimeID', labelCol: 'MechanicName' },
    Oil_Change: { sheet: FLEDX_SHEETS.OIL_CHANGE, idCol: 'Request_ID', labelCol: 'Registration_Number' },
    Oil_Change_Invoices: { sheet: FLEDX_SHEETS.OIL_CHANGE_INVOICES, idCol: 'Invoice_ID', labelCol: 'Invoice_Number' },
    Oil_Baseline_KM: { sheet: FLEDX_SHEETS.OIL_BASELINE_KM, idCol: 'BaselineID', labelCol: 'RegistrationNumber' },
    Oil_Change_Parts: { sheet: FLEDX_SHEETS.OIL_CHANGE_PARTS, idCol: 'Part_ID', labelCol: 'Part_Name' },
    Rider_Part_Requests: { sheet: FLEDX_SHEETS.RIDER_PART_REQUESTS, idCol: 'Part_Req_ID', labelCol: 'Registration_Number' },
    Repair_Requests: { sheet: FLEDX_SHEETS.REPAIR_REQUESTS, idCol: 'Repair_Req_ID', labelCol: 'Registration_Number' },
    Other_Part_Requests: { sheet: FLEDX_SHEETS.OTHER_PART_REQUESTS, idCol: 'Other_Part_Req_ID', labelCol: 'Part_Name' },
    Penalty_Records: { sheet: FLEDX_SHEETS.PENALTY_RECORDS, idCol: 'PenaltyID', labelCol: 'Reason' },
    Fine_Records: { sheet: FLEDX_SHEETS.FINE_RECORDS, idCol: 'Fine_ID', labelCol: 'Fine_Number' },
    Fine_Unmatched: { sheet: FLEDX_SHEETS.FINE_UNMATCHED, idCol: 'Unmatched_ID', labelCol: 'Fine_Number' },
    Documents: { sheet: FLEDX_SHEETS.DOCUMENTS, idCol: 'DocumentID', labelCol: 'FileName' },
    Requests: { sheet: FLEDX_SHEETS.REQUESTS, idCol: 'RequestID', labelCol: 'Subject' },
    Team_Contacts: { sheet: FLEDX_SHEETS.TEAM_CONTACTS, idCol: 'ContactID', labelCol: 'NameEnglish' },
    Emergency_Alerts: { sheet: FLEDX_SHEETS.EMERGENCY_ALERTS, idCol: 'AlertID', labelCol: 'RiderName' },
    Chat_Messages: { sheet: FLEDX_SHEETS.CHAT_MESSAGES, idCol: 'MessageID', labelCol: 'MessageText' },
    Notifications: { sheet: FLEDX_SHEETS.NOTIFICATIONS, idCol: 'NotificationID', labelCol: 'Title' },
    Projects: { sheet: FLEDX_SHEETS.PROJECTS, idCol: 'ProjectID', labelCol: 'ProjectName' },
    Bike_Brands: { sheet: FLEDX_SHEETS.BIKE_BRANDS, idCol: 'BrandID', labelCol: 'BrandName' },
    Bike_Owners: { sheet: FLEDX_SHEETS.BIKE_OWNERS, idCol: 'OwnerID', labelCol: 'OwnerName' },
    Work_Locations: { sheet: FLEDX_SHEETS.WORK_LOCATIONS, idCol: 'LocationID', labelCol: 'LocationName' }
  };
  return map[moduleName] || null;
}

function getAllSoftDeleteModuleNames_() {
  return [
    'Riders', 'Rider_Sessions', 'Admin_Users', 'Bikes', 'Handover', 'Receiving',
    'Live_Assigned_Bikes', 'Bike_Inspections', 'Maintenance_History', 'Mechanics',
    'Mechanic_Jobs', 'Mechanic_Attendance', 'Mechanic_Overtime', 'Oil_Change',
    'Oil_Change_Invoices', 'Oil_Baseline_KM', 'Oil_Change_Parts', 'Rider_Part_Requests',
    'Repair_Requests', 'Other_Part_Requests', 'Penalty_Records', 'Fine_Records',
    'Fine_Unmatched', 'Documents', 'Requests', 'Team_Contacts', 'Emergency_Alerts',
    'Chat_Messages', 'Notifications', 'Projects', 'Bike_Brands', 'Bike_Owners', 'Work_Locations'
  ];
}

function handleSoftDeleteRecord_(payload) {
  var ctx = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  return withLock_(function () {
    var moduleName = String(payload.moduleName || '').trim();
    var meta = getSoftDeleteModuleMeta_(moduleName);
    if (!meta) return jsonErr_('Soft delete not supported for module "' + moduleName + '".');
    var reason = String(payload.reason || 'Archived by Admin').trim();
    var ids = Array.isArray(payload.recordIds) ? payload.recordIds : (payload.recordId ? [payload.recordId] : []);
    if (ids.length === 0) return jsonErr_('At least one record ID is required.');

    var rows = getAllRows_(meta.sheet);
    var now = nowDubai_();
    var archivedCount = 0;
    var blocked = [];

    for (var i = 0; i < ids.length; i++) {
      var recId = String(ids[i] || '').trim().toUpperCase();
      var found = null;
      for (var r = 0; r < rows.length; r++) {
        if (String(rows[r][meta.idCol] || '').trim().toUpperCase() === recId) {
          found = rows[r];
          break;
        }
      }
      if (!found) continue;

      if (moduleName === 'Admin_Users' && String(found.AdminID || '').trim().toUpperCase() === String(ctx.admin.AdminID || '').trim().toUpperCase()) {
        blocked.push(recId + ': You cannot delete your own active Admin account.');
        continue;
      }
      var guard = checkProtectedFinancialDeletionGas_(meta.sheet, found);
      if (!guard.allowed) {
        blocked.push(guard.reason || (recId + ': Protected from deletion.'));
        continue;
      }

      var resolvedId = String(found[meta.idCol] || recId);
      updateRowObj_(meta.sheet, found._rowIndex, {
        Is_Deleted: 'TRUE',
        Deleted_At: now,
        Deleted_By: ctx.admin.AdminEmail,
        Delete_Reason: reason,
        UpdatedAt: now
      });
      recordSheetDeletionTombstoneGas_(meta.sheet, resolvedId, ctx.admin.AdminEmail, 'SOFT_DELETE', reason, 'ADMIN_PANEL');

      if (moduleName === 'Fine_Records') {
        var unmRows = getAllRows_(FLEDX_SHEETS.FINE_UNMATCHED);
        for (var u = 0; u < unmRows.length; u++) {
          if (String(unmRows[u].Fine_ID || '').trim().toUpperCase() === resolvedId.toUpperCase() &&
              String(unmRows[u].Resolution_Status || 'OPEN').toUpperCase() === 'OPEN') {
            updateRowObj_(FLEDX_SHEETS.FINE_UNMATCHED, unmRows[u]._rowIndex, { Resolution_Status: 'DELETED' });
          }
        }
      }
      archivedCount++;
    }

    SpreadsheetApp.flush();
    if (archivedCount === 0 && blocked.length > 0) return jsonErr_(blocked[0]);
    if (archivedCount > 0 && typeof getOrBumpSyncVersion_ === 'function') {
      getOrBumpSyncVersion_(moduleName, 'SOFT_DELETE', String(ids[0] || ''), ctx.admin.AdminEmail);
    }
    logActivity_('ADMIN', ctx.admin.AdminID, 'SOFT_DELETE', 'Archived ' + archivedCount + ' in ' + moduleName);
    return jsonOk_('Moved ' + archivedCount + ' record(s) to Recycle Bin.', { archivedCount: archivedCount, blocked: blocked });
  });
}

function handleGetRecycleBin_(payload) {
  requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN', 'VIEWER']);
  var modules = getAllSoftDeleteModuleNames_();
  var out = [];
  for (var m = 0; m < modules.length; m++) {
    var modName = modules[m];
    var meta = getSoftDeleteModuleMeta_(modName);
    if (!meta) continue;
    var rows = getAllRows_(meta.sheet);
    for (var i = 0; i < rows.length; i++) {
      if (String(rows[i].Is_Deleted || '').toUpperCase() === 'TRUE') {
        out.push({
          ModuleName: modName,
          RecordID: String(rows[i][meta.idCol] || ''),
          DisplayTitle: String(rows[i][meta.labelCol] || rows[i][meta.idCol] || ''),
          Deleted_At: String(rows[i].Deleted_At || ''),
          Deleted_By: String(rows[i].Deleted_By || ''),
          Delete_Reason: String(rows[i].Delete_Reason || '')
        });
      }
    }
  }
  return jsonOk_('Recycle bin loaded.', out.reverse());
}

function handleRestoreRecord_(payload) {
  var ctx = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  return withLock_(function () {
    var moduleName = String(payload.moduleName || '').trim();
    var recordId = String(payload.recordId || '').trim().toUpperCase();
    var meta = getSoftDeleteModuleMeta_(moduleName);
    if (!meta) return jsonErr_('Invalid module.');
    var row = findRowObj_(meta.sheet, meta.idCol, recordId);
    if (!row) return jsonErr_('Record not found.');
    var resolvedId = String(row[meta.idCol] || recordId);
    updateRowObj_(meta.sheet, row._rowIndex, {
      Is_Deleted: 'FALSE',
      Deleted_At: '',
      Deleted_By: '',
      Delete_Reason: '',
      UpdatedAt: nowDubai_()
    });
    markTombstoneRestoredGas_(meta.sheet, resolvedId, ctx.admin.AdminEmail);
    if (moduleName === 'Fine_Records') {
      var unmRows = getAllRows_(FLEDX_SHEETS.FINE_UNMATCHED);
      for (var u = 0; u < unmRows.length; u++) {
        if (String(unmRows[u].Fine_ID || '').trim().toUpperCase() === resolvedId.toUpperCase() &&
            String(unmRows[u].Resolution_Status || '').toUpperCase() === 'DELETED') {
          updateRowObj_(FLEDX_SHEETS.FINE_UNMATCHED, unmRows[u]._rowIndex, { Resolution_Status: 'OPEN' });
        }
      }
    }
    SpreadsheetApp.flush();
    if (typeof getOrBumpSyncVersion_ === 'function') {
      getOrBumpSyncVersion_(moduleName, 'RESTORE', resolvedId, ctx.admin.AdminEmail);
    }
    logActivity_('ADMIN', ctx.admin.AdminID, 'RESTORE_RECORD', 'Restored ' + moduleName + ':' + resolvedId);
    return jsonOk_('Record restored cleanly.', null);
  });
}

function handlePermanentDeleteRecord_(payload) {
  var ctx = requireAdminSession_(payload, ['SUPER_ADMIN']);
  return withLock_(function () {
    var moduleName = String(payload.moduleName || '').trim();
    var reason = String(payload.reason || 'Permanently deleted by SUPER_ADMIN').trim();
    var rawIds = Array.isArray(payload.recordIds) ? payload.recordIds : (payload.recordId ? [payload.recordId] : []);
    var ids = [];
    for (var k = 0; k < rawIds.length; k++) {
      var clean = String(rawIds[k] || '').trim();
      if (clean) ids.push(clean);
    }
    if (!moduleName || ids.length === 0) return jsonErr_('Module name and at least one record ID are required.');
    var meta = getSoftDeleteModuleMeta_(moduleName);
    if (!meta) return jsonErr_('Permanent delete not supported for module "' + moduleName + '".');
    var sheet = getSpreadsheet_().getSheetByName(meta.sheet);
    if (!sheet) return jsonErr_('Sheet tab "' + meta.sheet + '" not found.');

    var deletedCount = 0;
    var blocked = [];
    var deletedIds = [];

    for (var i = 0; i < ids.length; i++) {
      var recId = ids[i];
      var row = findRowObj_(meta.sheet, meta.idCol, recId);
      if (!row) {
        recordSheetDeletionTombstoneGas_(meta.sheet, recId, ctx.admin.AdminEmail, 'HARD_DELETE', reason, 'ADMIN_PANEL');
        continue;
      }
      var resolvedId = String(row[meta.idCol] || recId);
      if (moduleName === 'Admin_Users' && resolvedId.toUpperCase() === String(ctx.admin.AdminID || '').trim().toUpperCase()) {
        blocked.push(resolvedId + ': You cannot permanently delete your own active Admin account.');
        continue;
      }
      var guard = checkProtectedFinancialDeletionGas_(meta.sheet, row);
      if (!guard.allowed) {
        blocked.push(guard.reason || (resolvedId + ': Protected from permanent deletion.'));
        continue;
      }

      var delRes = deleteRowsByRecordIdVerifiedGas_(sheet, meta.idCol, resolvedId);
      if (!delRes.verifiedGone) {
        blocked.push(resolvedId + ': Failed to verify deletion in Google Sheets.');
        continue;
      }
      recordSheetDeletionTombstoneGas_(meta.sheet, resolvedId, ctx.admin.AdminEmail, 'HARD_DELETE', reason, 'ADMIN_PANEL');

      if (moduleName === 'Fine_Records') {
        var unmSheet = getSpreadsheet_().getSheetByName(FLEDX_SHEETS.FINE_UNMATCHED);
        if (unmSheet) {
          var unmRows = getAllRows_(FLEDX_SHEETS.FINE_UNMATCHED);
          for (var u = 0; u < unmRows.length; u++) {
            if (String(unmRows[u].Fine_ID || '').trim().toUpperCase() === resolvedId.toUpperCase()) {
              deleteRowsByRecordIdVerifiedGas_(unmSheet, 'Unmatched_ID', String(unmRows[u].Unmatched_ID || ''));
            }
          }
        }
      }
      deletedCount++;
      deletedIds.push(resolvedId);
    }

    if (deletedCount === 0 && blocked.length > 0) return jsonErr_(blocked[0]);
    if (deletedCount === 0) return jsonErr_('No matching record(s) found to permanently delete.');

    if (typeof getOrBumpSyncVersion_ === 'function') {
      getOrBumpSyncVersion_(moduleName, 'PERMANENT_DELETE', deletedIds.join(','), ctx.admin.AdminEmail);
    }
    logActivity_('ADMIN', ctx.admin.AdminID, 'PERMANENT_DELETE', 'Permanently deleted ' + deletedCount + ' from ' + moduleName + ' (' + deletedIds.join(', ') + ')');
    var msg = blocked.length > 0
      ? 'Permanently deleted ' + deletedCount + ' record(s) from ' + moduleName + '; ' + blocked.length + ' protected (' + blocked[0] + ').'
      : 'Permanently deleted and verified ' + deletedCount + ' record(s) from ' + moduleName + '.';
    return jsonOk_(msg, { deletedCount: deletedCount, deletedIds: deletedIds, blocked: blocked, verifiedGone: true });
  });
}

function handleEmptyRecycleBin_(payload) {
  var ctx = requireAdminSession_(payload, ['SUPER_ADMIN']);
  return withLock_(function () {
    var moduleFilter = String((payload && payload.moduleName) || 'ALL').trim();
    var targetModules = (moduleFilter && moduleFilter !== 'ALL' && getSoftDeleteModuleMeta_(moduleFilter))
      ? [moduleFilter]
      : getAllSoftDeleteModuleNames_();

    var deletedCount = 0;
    var blocked = [];
    for (var m = 0; m < targetModules.length; m++) {
      var modName = targetModules[m];
      var meta = getSoftDeleteModuleMeta_(modName);
      if (!meta) continue;
      var sheet = getSpreadsheet_().getSheetByName(meta.sheet);
      if (!sheet) continue;
      var rows = getAllRows_(meta.sheet);
      var archivedRows = rows.filter(function (r) {
        return String(r.Is_Deleted || '').trim().toUpperCase() === 'TRUE';
      });
      for (var i = 0; i < archivedRows.length; i++) {
        var rObj = archivedRows[i];
        var recId = String(rObj[meta.idCol] || '').trim();
        if (!recId) continue;
        var guard = checkProtectedFinancialDeletionGas_(meta.sheet, rObj);
        if (!guard.allowed) {
          blocked.push(guard.reason || (recId + ': Protected'));
          continue;
        }
        var delRes = deleteRowsByRecordIdVerifiedGas_(sheet, meta.idCol, recId);
        if (!delRes.verifiedGone) {
          blocked.push(recId + ': Verification failed');
          continue;
        }
        recordSheetDeletionTombstoneGas_(meta.sheet, recId, ctx.admin.AdminEmail, 'HARD_DELETE', 'Recycle Bin emptied by SUPER_ADMIN', 'ADMIN_PANEL');
        if (modName === 'Fine_Records') {
          var unmSheet = getSpreadsheet_().getSheetByName(FLEDX_SHEETS.FINE_UNMATCHED);
          if (unmSheet) {
            var unmRows = getAllRows_(FLEDX_SHEETS.FINE_UNMATCHED);
            for (var u = 0; u < unmRows.length; u++) {
              if (String(unmRows[u].Fine_ID || '').trim().toUpperCase() === recId.toUpperCase()) {
                deleteRowsByRecordIdVerifiedGas_(unmSheet, 'Unmatched_ID', String(unmRows[u].Unmatched_ID || ''));
              }
            }
          }
        }
        deletedCount++;
      }
    }
    if (deletedCount === 0 && blocked.length > 0) return jsonErr_('No records deleted; ' + blocked.length + ' protected (' + blocked[0] + ').');
    if (deletedCount > 0 && typeof getOrBumpSyncVersion_ === 'function') {
      getOrBumpSyncVersion_(moduleFilter || 'ALL', 'EMPTY_RECYCLE_BIN', String(deletedCount), ctx.admin.AdminEmail);
    }
    logActivity_('ADMIN', ctx.admin.AdminID, 'EMPTY_RECYCLE_BIN', 'Purged ' + deletedCount + ' archived record(s) (scope: ' + (moduleFilter || 'ALL') + ')');
    return jsonOk_(
      deletedCount === 0
        ? 'Recycle Bin is already empty.'
        : 'Recycle Bin emptied: permanently deleted and verified ' + deletedCount + ' record(s).',
      { deletedCount: deletedCount, blocked: blocked, verifiedGone: true }
    );
  });
}

function handleBulkImportData_(payload) {
  var ctx = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  return withLock_(function () {
    var targetModule = String(payload.targetModule || '').trim();
    var duplicateMode = String(payload.duplicateMode || 'SKIP').toUpperCase();
    var sourceType = String(payload.sourceType || 'CSV').toUpperCase();
    var rows = Array.isArray(payload.rows) ? payload.rows : [];
    if (!targetModule || rows.length === 0) return jsonErr_('Target module and rows array are required.');

    var now = nowDubai_();
    var importedCount = 0;
    var updatedCount = 0;
    var skippedCount = 0;
    var failedCount = 0;
    var errors = [];
    var allowRestoreTombstone = Boolean(payload.allowRestoreTombstone === true || String(payload.allowRestoreTombstone || '').toUpperCase() === 'TRUE');
    var tombstoneMap = typeof getActiveTombstoneMapGas_ === 'function' ? getActiveTombstoneMapGas_() : {};

    for (var i = 0; i < rows.length; i++) {
      var r = rows[i] || {};
      if (targetModule === 'Riders') {
        var riderId = String(r.RiderID || '').trim().toUpperCase();
        var fullName = String(r.FullName || '').trim();
        if (!riderId || !fullName) {
          failedCount++;
          errors.push({ rowNumber: i + 1, error: 'Missing RiderID or FullName' });
          continue;
        }
        if (!allowRestoreTombstone && typeof isRecordTombstonedGas_ === 'function' && isRecordTombstonedGas_(FLEDX_SHEETS.RIDERS, riderId, tombstoneMap, 'HARD_DELETE')) {
          skippedCount++;
          errors.push({ rowNumber: i + 1, error: 'Skipped permanently deleted Rider ' + riderId + ' (tombstoned in Sync_Deletions)' });
          continue;
        }
        var existingR = findRowObj_(FLEDX_SHEETS.RIDERS, 'RiderID', riderId);
        if (existingR) {
          if (duplicateMode === 'UPDATE') {
            var isDeletedExistingR = String(existingR.Is_Deleted || '').trim().toUpperCase() === 'TRUE';
            if (isDeletedExistingR && !allowRestoreTombstone) {
              skippedCount++;
              continue;
            }
            updateRowObj_(FLEDX_SHEETS.RIDERS, existingR._rowIndex, {
              FullName: fullName,
              Mobile: r.Mobile || existingR.Mobile,
              Project: r.Project || existingR.Project,
              WorkLocation: r.WorkLocation || existingR.WorkLocation,
              Is_Deleted: allowRestoreTombstone ? 'FALSE' : (existingR.Is_Deleted || 'FALSE'),
              UpdatedAt: now
            });
            if (allowRestoreTombstone && isDeletedExistingR && typeof markTombstoneRestoredGas_ === 'function') {
              markTombstoneRestoredGas_(FLEDX_SHEETS.RIDERS, riderId, ctx.admin.AdminEmail);
            }
            updatedCount++;
          } else {
            skippedCount++;
          }
          continue;
        }
        appendRowObj_(FLEDX_SHEETS.RIDERS, {
          RiderID: riderId,
          FullName: fullName,
          Mobile: String(r.Mobile || '+971500000000'),
          Email: String(r.Email || ''),
          Project: String(r.Project || 'NOON FOOD'),
          BikeBrand: String(r.BikeBrand || 'Honda 150'),
          BikeOwner: String(r.BikeOwner || 'FLEDX Delivery Service'),
          WorkLocation: String(r.WorkLocation || 'ABU DHABI'),
          ProfilePhotoFileID: '',
          PINHash: hashSecret_(String(r.PIN || '1234')),
          Status: String(r.Status || 'APPROVED').toUpperCase(),
          RegistrationDate: now,
          ApprovedBy: ctx.admin.AdminEmail,
          ApprovalDate: now,
          CreatedAt: now,
          UpdatedAt: now,
          Is_Deleted: 'FALSE',
          ProfileLocked: 'FALSE',
          ProfileUpdatedOnceAt: ''
        });
        if (allowRestoreTombstone && typeof markTombstoneRestoredGas_ === 'function') {
          markTombstoneRestoredGas_(FLEDX_SHEETS.RIDERS, riderId, ctx.admin.AdminEmail);
        }
        importedCount++;
      } else if (targetModule === 'Bikes') {
        var bikeId = String(r.BikeID || generateId_('BIKE')).trim().toUpperCase();
        var regNo = String(r.RegistrationNumber || '').trim().toUpperCase();
        if (!regNo) {
          failedCount++;
          errors.push({ rowNumber: i + 1, error: 'Missing RegistrationNumber' });
          continue;
        }
        if (!allowRestoreTombstone && typeof isRecordTombstonedGas_ === 'function' && isRecordTombstonedGas_(FLEDX_SHEETS.BIKES, bikeId, tombstoneMap, 'HARD_DELETE')) {
          skippedCount++;
          errors.push({ rowNumber: i + 1, error: 'Skipped permanently deleted Bike ' + bikeId + ' (tombstoned in Sync_Deletions)' });
          continue;
        }
        var existingB = findRowObj_(FLEDX_SHEETS.BIKES, 'BikeID', bikeId);
        if (existingB) {
          if (duplicateMode === 'UPDATE') {
            var isDeletedExistingB = String(existingB.Is_Deleted || '').trim().toUpperCase() === 'TRUE';
            if (isDeletedExistingB && !allowRestoreTombstone) {
              skippedCount++;
              continue;
            }
            updateRowObj_(FLEDX_SHEETS.BIKES, existingB._rowIndex, {
              BikeBrand: r.BikeBrand || existingB.BikeBrand,
              CurrentKM: r.CurrentKM ? Number(r.CurrentKM) : existingB.CurrentKM,
              Is_Deleted: allowRestoreTombstone ? 'FALSE' : (existingB.Is_Deleted || 'FALSE'),
              UpdatedAt: now
            });
            if (allowRestoreTombstone && isDeletedExistingB && typeof markTombstoneRestoredGas_ === 'function') {
              markTombstoneRestoredGas_(FLEDX_SHEETS.BIKES, bikeId, ctx.admin.AdminEmail);
            }
            updatedCount++;
          } else {
            skippedCount++;
          }
          continue;
        }
        appendRowObj_(FLEDX_SHEETS.BIKES, {
          BikeID: bikeId,
          BikeBrand: String(r.BikeBrand || 'Honda 150'),
          BikeModel: String(r.BikeModel || ''),
          RegistrationNumber: regNo,
          ChassisNumber: String(r.ChassisNumber || ''),
          EngineNumber: String(r.EngineNumber || ''),
          CurrentKM: Number(r.CurrentKM || 0),
          BikeStatus: String(r.BikeStatus || 'AVAILABLE').toUpperCase(),
          BikeOwner: String(r.BikeOwner || 'FLEDX Delivery Service'),
          WorkLocation: String(r.WorkLocation || 'ABU DHABI'),
          ParkingLocation: String(r.ParkingLocation || ''),
          MulkiyaExpiry: String(r.MulkiyaExpiry || ''),
          CreatedAt: now,
          UpdatedAt: now,
          Is_Deleted: 'FALSE'
        });
        if (allowRestoreTombstone && typeof markTombstoneRestoredGas_ === 'function') {
          markTombstoneRestoredGas_(FLEDX_SHEETS.BIKES, bikeId, ctx.admin.AdminEmail);
        }
        importedCount++;
      }
    }

    appendRowObj_(FLEDX_SHEETS.BULK_IMPORT_HISTORY, {
      ImportID: generateId_('IMP'),
      TargetModule: targetModule,
      SourceType: sourceType,
      DuplicateMode: duplicateMode,
      TotalRows: rows.length,
      ImportedCount: importedCount,
      UpdatedCount: updatedCount,
      SkippedCount: skippedCount,
      FailedCount: failedCount,
      ImportedBy: ctx.admin.AdminEmail,
      CreatedAt: now
    });

    return jsonOk_('Bulk import complete.', {
      importedCount: importedCount,
      updatedCount: updatedCount,
      skippedCount: skippedCount,
      failedCount: failedCount,
      errors: errors
    });
  });
}


/****************************************
 * MODULE: Code.gs
 ****************************************/

/**
 * FLEDX DELIVERY SERVICE — Google Apps Script Web App Entry Router
 */

function doGet(e) {
  return jsonOk_('FLEDX Delivery Service Apps Script API is active.', {
    service: 'FLEDX_API',
    timezone: 'Asia/Dubai'
  });
}

function doPost(e) {
  try {
    var raw = e && e.postData && e.postData.contents ? e.postData.contents : '{}';
    var payload = JSON.parse(raw);
    var action = String(payload.action || '').trim();

    switch (action) {
      // Authentication
      case 'registerRider': return handleRegisterRider_(payload);
      case 'loginRider': return handleLoginRider_(payload);
      case 'validateSession': return handleValidateSession_(payload);
      case 'logoutRider': return handleLogoutRider_(payload);
      case 'adminLogin': return handleAdminLogin_(payload);
      case 'validateAdminSession': return handleValidateAdminSession_(payload);
      case 'refreshAdminSession': return handleRefreshAdminSession_(payload);
      case 'adminLogout': return handleAdminLogout_(payload);
      case 'adminLogoutAllDevices': return handleAdminLogoutAllDevices_(payload);
      case 'adminGetSessionAudit': return handleAdminGetSessionAudit_(payload);

      // Rider
      case 'getDropdownData': return handleGetDropdownData_();
      case 'getRiderDashboard': return handleGetRiderDashboard_(payload);
      case 'getMyPenalties': return handleGetMyPenalties_(payload);
      case 'getRiderProfile': return handleGetRiderProfile_(payload);
      case 'updateRiderProfile': return handleUpdateRiderProfile_(payload);
      case 'uploadProfilePhoto': return handleUploadProfilePhoto_(payload);

      // Bike
      case 'getCurrentAssignedBike': return handleGetCurrentAssignedBike_(payload);
      case 'getBikeMulkiya': return handleGetBikeMulkiya_(payload);
      case 'getBikeHistory': return handleGetBikeHistory_(payload);

      // Documents
      case 'uploadDocument': return handleUploadDocument_(payload);
      case 'getMyDocuments': return handleGetMyDocuments_(payload);
      case 'getDocumentSecurely': return handleGetDocumentSecurely_(payload);

      // Oil Change
      case 'getOilChangeStatus': return handleGetOilChangeStatus_(payload);
      case 'submitOilChangeRequest': return handleSubmitOilChangeRequest_(payload);
      case 'getMyOilChangeRequests': return handleGetMyOilChangeRequests_(payload);

      // Requests & Notifications
      case 'submitRequest': return handleSubmitRequest_(payload);
      case 'getMyRequests': return handleGetMyRequests_(payload);
      case 'getMyNotifications': return handleGetMyNotifications_(payload);
      case 'markNotificationRead': return handleMarkNotificationRead_(payload);

      // Chat
      case 'getMyConversation': return handleGetMyConversation_(payload);
      case 'sendChatMessage': return handleSendChatMessage_(payload);
      case 'getUnreadMessageCount': return handleGetUnreadMessageCount_(payload);

      // Admin & Forms Operations
      case 'getAdminDashboard': return handleGetAdminDashboard_(payload);
      case 'searchRiders': return handleSearchRiders_(payload);
      case 'getAvailableBikes': return handleGetAvailableBikes_(payload);
      case 'searchBikes': return handleSearchBikes_(payload);
      case 'getAllRiders': return handleGetAllRiders_(payload);
      case 'approveRider': return handleApproveRider_(payload);
      case 'rejectRider': return handleRejectRider_(payload);
      case 'suspendRider': return handleSuspendRider_(payload);
      case 'adminUpdateRider': return handleAdminUpdateRider_(payload);
      case 'getAllBikes': return handleGetAllBikes_(payload);
      case 'addBike': return handleAddBike_(payload);
      case 'updateBike': return handleUpdateBike_(payload);
      case 'createHandover': return handleCreateHandover_(payload);
      case 'createReceiving': return handleCreateReceiving_(payload);
      case 'createBikeInspection': return handleCreateBikeInspection_(payload);
      case 'getBikeInspections': return handleGetBikeInspections_(payload);
      case 'getMaintenanceHistory': return handleGetMaintenanceHistory_(payload);
      case 'resolveMaintenance': return handleResolveMaintenance_(payload);
      case 'getPenaltyRecords': return handleGetPenaltyRecords_(payload);
      case 'createPenalty': return handleCreatePenalty_(payload);
      case 'reviewPenalty': return handleReviewPenalty_(payload);
      case 'recordPenaltyPayment': return handleRecordPenaltyPayment_(payload);
      case 'updatePenaltyRecord': return handleUpdatePenaltyRecord_(payload);
      case 'getLiveAssignments': return handleGetLiveAssignments_(payload);
      case 'getAllDocuments': return handleGetAllDocuments_(payload);
      case 'getDriveFilesRegistry': return handleGetDriveFilesRegistry_(payload);
      case 'runMulkiyaExpiryCheck': return handleRunMulkiyaExpiryCheck_(payload);
      case 'replaceDocument': return handleReplaceDocument_(payload);
      case 'reviewDocument': return handleReviewDocument_(payload);
      case 'getAllRequests': return handleGetAllRequests_(payload);
      case 'reviewRequest': return handleReviewRequest_(payload);
      case 'getOilBaselines': return handleGetOilBaselines_(payload);
      case 'addOilBaseline': return handleAddOilBaseline_(payload);
      case 'deleteOilBaseline': return handleDeleteOilBaseline_(payload);
      case 'getOilChangeRequests': return handleGetOilChangeRequests_(payload);
      case 'adminReviewOilRequest': return handleAdminReviewOilRequest_(payload);
      case 'adminVerifyOilCompletion': return handleAdminVerifyOilCompletion_(payload);
      case 'approveOilChange': return handleApproveOilChange_(payload);
      case 'rejectOilChange': return handleRejectOilChange_(payload);
      case 'getAllConversations': return handleGetAllConversations_(payload);
      case 'markAdminConversationRead': return handleMarkAdminConversationRead_(payload);
      case 'sendAdminMessage': return handleSendAdminMessage_(payload);
      case 'getActivityLogs': return handleGetActivityLogs_(payload);
      case 'manageDropdowns': return handleManageDropdowns_(payload);
      case 'getAdminUsers': return handleGetAdminUsers_(payload);
      case 'manageAdminUser': return handleManageAdminUser_(payload);
      case 'getSettings': return handleGetSettings_(payload);
      case 'updateSettings': return handleUpdateSettings_(payload);
      case 'syncFromServer': return handleSyncFromServer_(payload);
      case 'syncIncrementalEvents': return handleSyncIncrementalEvents_(payload);
      case 'pullAllToServer': return handlePullAllToServer_(payload);
      case 'pullIncrementalChanges': return handlePullIncrementalChanges_(payload);
      case 'runDataReconciliation': return handleRunDataReconciliationGas_(payload);
      case 'uploadFileToDrive': return handleUploadFileToDrive_(payload);
      case 'verifyDriveFile': return handleVerifyDriveFile_(payload);
      case 'getDriveFile': return handleGetDriveFile_(payload);

      // Mechanic & Oil Change Mechanic Operations
      case 'registerMechanic': return handleRegisterMechanic_(payload);
      case 'loginMechanic': return handleLoginMechanic_(payload);
      case 'loginOilChangeMechanic': return handleLoginOilChangeMechanic_(payload);
      case 'validateOilMechanicSession': return handleValidateOilMechanicSession_(payload);
      case 'logoutOilMechanic': return handleLogoutOilMechanic_(payload);
      case 'getOilMechanicDashboard': return handleGetOilMechanicDashboard_(payload);
      case 'getMechanicDashboard': return handleGetMechanicDashboard_(payload);
      case 'getMechanicJobs': return handleGetMechanicJobs_(payload);
      case 'mechanicUpdateJob': return handleMechanicUpdateJob_(payload);
      case 'mechanicCheckIn': return handleMechanicCheckIn_(payload);
      case 'mechanicCheckOut': return handleMechanicCheckOut_(payload);
      case 'mechanicBreakToggle': return handleMechanicBreakToggle_(payload);
      case 'mechanicRequestOvertime': return handleMechanicRequestOvertime_(payload);
      case 'getMechanicAttendance': return handleGetMechanicAttendance_(payload);
      case 'getMechanicOvertime': return handleGetMechanicOvertime_(payload);
      case 'adminGetAllMechanics': return handleAdminGetAllMechanics_(payload);
      case 'adminCreateMechanic': return handleAdminCreateMechanic_(payload);
      case 'adminToggleMechanicStatus': return handleAdminToggleMechanicStatus_(payload);
      case 'adminResetMechanicPassword': return handleAdminResetMechanicPassword_(payload);
      case 'adminApproveMechanic': return handleAdminApproveMechanic_(payload);
      case 'adminAssignOilMechanic': return handleAdminAssignOilMechanic_(payload);
      case 'getMechanicAssignments': return handleGetMechanicAssignments_(payload);
      case 'adminAssignMechanicJob': return handleAdminAssignMechanicJob_(payload);
      case 'adminGetMechanicAttendance': return handleAdminGetMechanicAttendance_(payload);
      case 'adminGetMechanicOvertime': return handleAdminGetMechanicOvertime_(payload);
      case 'adminReviewMechanicOvertime': return handleAdminReviewMechanicOvertime_(payload);
      case 'adminGetMechanicJobs': return handleAdminGetMechanicJobs_(payload);
      case 'getMechanicOilRequests': return handleGetMechanicOilRequests_(payload);
      case 'mechanicAcceptOilJob': return handleMechanicAcceptOilJob_(payload);
      case 'mechanicStartOilService': return handleMechanicStartOilService_(payload);
      case 'mechanicCompleteOilService': return handleMechanicCompleteOilService_(payload);

      // Team Contacts
      case 'getTeamContacts': return handleGetTeamContacts_(payload);
      case 'adminGetTeamContacts': return handleAdminGetTeamContacts_(payload);
      case 'adminSaveTeamContact': return handleAdminSaveTeamContact_(payload);
      case 'adminDeleteTeamContact': return handleAdminDeleteTeamContact_(payload);

      // Emergency Alerts & Admin Broadcast Notifications
      case 'getEmergencyAlerts': return handleGetEmergencyAlerts_(payload);
      case 'submitEmergencyAlert': return handleSubmitEmergencyAlert_(payload);
      case 'resolveEmergencyAlert': return handleResolveEmergencyAlert_(payload);
      case 'adminSendAlertNotification': return handleAdminSendAlertNotification_(payload);
      case 'adminGetSentAlerts': return handleAdminGetSentAlerts_(payload);
      case 'getMechanicNotifications': return handleGetMechanicNotifications_(payload);
      case 'markMechanicNotificationRead': return handleMarkMechanicNotificationRead_(payload);

      // Parts Catalogue, Rider Part/Repair Requests, Mechanic Unlisted Parts & Invoices
      case 'getPartsCatalogue': return handleGetPartsCatalogue_(payload);
      case 'getPartsPriceHistory': return handleGetPartsPriceHistory_(payload);
      case 'adminSavePart': return handleAdminSavePart_(payload);
      case 'adminTogglePartStatus': return handleAdminTogglePartStatus_(payload);
      case 'riderSubmitPartRequest': return handleRiderSubmitPartRequest_(payload);
      case 'riderSubmitRepairRequest': return handleRiderSubmitRepairRequest_(payload);
      case 'getMyPartsAndRepairRequests': return handleGetMyPartsAndRepairRequests_(payload);
      case 'adminGetPartsAndRepairRequests': return handleAdminGetPartsAndRepairRequests_(payload);
      case 'adminReviewRiderPartRequest': return handleAdminReviewRiderPartRequest_(payload);
      case 'adminReviewRepairRequest': return handleAdminReviewRepairRequest_(payload);
      case 'mechanicSubmitOtherPartRequest': return handleMechanicSubmitOtherPartRequest_(payload);
      case 'adminReviewOtherPartRequest': return handleAdminReviewOtherPartRequest_(payload);
      case 'getOilChangeInvoices': return handleGetOilChangeInvoices_(payload);
      case 'getAdminReports': return handleGetAdminReports_(payload);

      // Connection Health Check, Soft Delete & Bulk Import
      case 'healthCheck':
      case 'testConnection': return handleTestConnection_(payload);
      case 'softDeleteRecord':
      case 'bulkSoftDeleteRecords': return handleSoftDeleteRecord_(payload);
      case 'getRecycleBin': return handleGetRecycleBin_(payload);
      case 'restoreRecord': return handleRestoreRecord_(payload);
      case 'permanentDeleteRecord':
      case 'bulkPermanentDeleteRecords': return handlePermanentDeleteRecord_(payload);
      case 'emptyRecycleBin': return handleEmptyRecycleBin_(payload);
      case 'bulkImportData': return handleBulkImportData_(payload);

      default:
        return jsonErr_('Unknown API action: ' + action);
    }
  } catch (err) {
    return jsonErr_(err && err.message ? err.message : 'Internal server error.');
  }
}
