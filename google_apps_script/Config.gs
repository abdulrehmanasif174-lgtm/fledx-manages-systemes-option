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

function getSpreadsheet_() {
  var id = getProp_(PROP_KEYS.SPREADSHEET_ID) || DEFAULT_CENTRAL_SPREADSHEET_ID;
  if (!id || id === '1MvA0FjqNdNYCQQnduEBrrdiIxMdIhm-Ohk-dBhoBgy4') {
    id = DEFAULT_CENTRAL_SPREADSHEET_ID;
    setProp_(PROP_KEYS.SPREADSHEET_ID, id);
  }
  if (!getProp_(PROP_KEYS.SPREADSHEET_ID)) {
    setProp_(PROP_KEYS.SPREADSHEET_ID, id);
  }
  return SpreadsheetApp.openById(id);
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
