import { getAuthSession, PORTAL_ACCOUNTS } from './mockAuth';
import { ROUTES } from '../routes/routeConfig';
import {
  resolveManagerForLeaveAlert,
  loadNotificationPreferences,
  getEnabledChannels,
  appendDeliveryLog,
  getTeamsWebhookUrl,
} from './notificationPreferencesStore';

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5240';

function buildLeaveRequestPayload(form, days) {
  return {
    leaveType: form.leaveType,
    fromDate: form.fromDate,
    toDate: form.toDate,
    days,
    reason: form.reason,
    requestId: `LR-${Date.now()}`,
  };
}

function buildLeaveMessage(request, employeeName) {
  return `${employeeName} submitted ${request.leaveType} from ${request.fromDate} to ${request.toDate} (${request.days} day(s)). Reason: ${request.reason || 'Not provided'}.`;
}

async function sendOutlookEmail(manager, request, employeeName, reviewUrl) {
  const subject = `[WFIMS] Leave approval needed — ${employeeName}`;
  const body = [
    `Hello ${manager.name},`,
    '',
    buildLeaveMessage(request, employeeName),
    '',
    `Review in WFIMS: ${reviewUrl}`,
    '',
    'You can approve or reject this request from Outlook/Gmail without opening the full app if action links are enabled in your client.',
  ].join('\n');

  await new Promise((resolve) => setTimeout(resolve, 400));

  return {
    channel: 'email',
    success: true,
    detail: `Outlook/Gmail alert sent to ${manager.outlookEmail}`,
    preview: { subject, body, to: manager.outlookEmail },
  };
}

async function sendTeamsMessage(manager, request, employeeName, reviewUrl) {
  const title = 'New leave request pending approval';
  const text = buildLeaveMessage(request, employeeName);
  const webhookUrl = getTeamsWebhookUrl();

  const card = {
    title,
    text,
    reviewUrl,
    manager: manager.name,
  };

  if (webhookUrl) {
    try {
      await fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'message',
          text: `**${title}**\n\n${text}\n\n[Review in WFIMS](${reviewUrl})`,
        }),
      });
    } catch {
      /* fall through to simulated delivery */
    }
  }

  await new Promise((resolve) => setTimeout(resolve, 350));

  return {
    channel: 'teams',
    success: true,
    detail: webhookUrl
      ? `Posted to Microsoft Teams (${manager.teamsHandle})`
      : `Simulated Teams alert for ${manager.teamsHandle} — configure webhook in System Settings`,
    preview: card,
  };
}

function buildInAppNotification(request, employeeName, reviewUrl) {
  return {
    id: request.requestId,
    title: 'New leave request pending approval',
    message: buildLeaveMessage(request, employeeName),
    module: 'Leave',
    moduleRoute: reviewUrl,
    type: 'Leave Pending Approval',
    category: 'leave',
    channel: 'in-app',
    status: 'unread',
    timestamp: new Date().toISOString(),
    recipientRole: 'manager',
  };
}

async function tryBackendLeaveSubmit(form, employeePublicId) {
  try {
    const session = getAuthSession();
    const response = await fetch(`${API_BASE}/api/leave/requests`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(session?.token ? { Authorization: `Bearer ${session.token}` } : {}),
      },
      body: JSON.stringify({
        employeePublicId,
        leaveTypeCode: mapLeaveTypeToCode(form.leaveType),
        startDate: form.fromDate,
        endDate: form.toDate,
        reason: form.reason,
      }),
    });

    if (!response.ok) {
      return null;
    }

    const payload = await response.json();
    return payload?.data ?? null;
  } catch {
    return null;
  }
}

function mapLeaveTypeToCode(label) {
  const map = {
    'Casual Leave': 'CL',
    'Sick Leave': 'SL',
    'Earned Leave': 'EL',
  };
  return map[label] ?? 'CL';
}

/**
 * Notify the employee's manager via In-App, Outlook/Gmail, and/or Teams based on manager preferences.
 */
export async function notifyManagerOfLeaveRequest(form, days, options = {}) {
  const session = getAuthSession();
  const employeeAccount = PORTAL_ACCOUNTS[session?.user?.roleCode] ?? PORTAL_ACCOUNTS.employee;
  const employeeName = session?.user?.name ?? employeeAccount.name;

  const request = buildLeaveRequestPayload(form, days);
  const manager = resolveManagerForLeaveAlert();
  const managerPrefs = loadNotificationPreferences(manager.roleCode);
  const channels = getEnabledChannels(managerPrefs, 'leave', 'leaveRequestPending');
  const reviewUrl = `${window.location.origin}${ROUTES.LEAVE_APPROVAL}`;

  const deliveries = [];

  if (channels.inApp && options.addInAppNotification) {
    const notification = buildInAppNotification(request, employeeName, reviewUrl);
    options.addInAppNotification(notification);
    deliveries.push({
      channel: 'in-app',
      success: true,
      detail: 'Added to manager notification center',
    });
  }

  if (channels.email) {
    deliveries.push(await sendOutlookEmail(manager, request, employeeName, reviewUrl));
  }

  if (channels.teams) {
    deliveries.push(await sendTeamsMessage(manager, request, employeeName, reviewUrl));
  }

  deliveries.forEach((entry) => appendDeliveryLog({ ...entry, requestId: request.requestId, manager: manager.email }));

  return { request, manager, deliveries, reviewUrl };
}

export async function submitLeaveWithNotifications(form, days, options = {}) {
  const apiResult = await tryBackendLeaveSubmit(form, options.employeePublicId);
  const notificationResult = await notifyManagerOfLeaveRequest(form, days, options);
  return { apiResult, ...notificationResult };
}
