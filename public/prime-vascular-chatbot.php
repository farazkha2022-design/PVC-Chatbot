<?php
/**
 * Plugin Name: Prime Vascular Care - PVC Chatbot
 * Plugin URI: https://primevascularcare.com
 * Description: Integrates PVC Chatbot with custom WordPress Admin Dashboard for Patient Appointments.
 * Version: 1.0.0
 * Author: Prime Vascular Care AI Team
 */

if (!defined('ABSPATH')) exit; // Exit if accessed directly

// Replace with your live app URL
define('PVC_CHATBOT_APP_URL', 'https://ais-dev-pl2i24oa7izpee3otuzxp6-47414131229.asia-southeast1.run.app');
define('PVC_COORDINATOR_EMAIL', 'info@pvcdoc.com');

// 1. Inject Floating Chatbot Widget on all WordPress Pages
add_action('wp_footer', 'pvc_inject_chatbot_floating_widget');
function pvc_inject_chatbot_floating_widget() {
    ?>
    <!-- Prime Vascular Care Floating Widget -->
    <iframe
      src="<?php echo esc_url(PVC_CHATBOT_APP_URL); ?>"
      id="pvc-chat-iframe"
      style="border: none; position: fixed; bottom: 20px; right: 20px; width: 420px; height: 660px; z-index: 999999; border-radius: 20px; box-shadow: 0 12px 40px rgba(0,0,0,0.25); max-width: calc(100vw - 30px); max-height: calc(100vh - 30px);"
      allow="microphone"
      title="Prime Vascular Care Chatbot"
    ></iframe>
    <?php
}

// 2. Add WordPress Admin Dashboard Menu "PVC Chatbot Leads"
add_action('admin_menu', 'pvc_register_admin_dashboard');
function pvc_register_admin_dashboard() {
    add_menu_page(
        'PVC Chatbot Leads',
        'PVC Chatbot Leads',
        'manage_options',
        'pvc-chatbot-leads',
        'pvc_render_leads_dashboard',
        'dashicons-format-chat',
        25
    );
}

// 3. Render Custom Admin Dashboard in WordPress
function pvc_render_leads_dashboard() {
    ?>
    <div class="wrap" style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">
        <div style="background: #0B132B; color: white; padding: 25px; border-radius: 12px; margin-top: 15px; display: flex; items-center; justify-content: space-between;">
            <div>
                <h1 style="color: white; margin: 0; font-size: 22px; font-weight: 800;">
                    <span style="background: #E13845; padding: 4px 10px; border-radius: 6px; font-size: 14px; margin-right: 8px;">PVC</span>
                    Prime Vascular Care - PVC Leads Dashboard
                </h1>
                <p style="color: #fda4af; margin: 5px 0 0 0; font-size: 13px;">
                    Coordinator Notification Email: <strong><?php echo esc_html(PVC_COORDINATOR_EMAIL); ?></strong>
                </p>
            </div>
            <a href="<?php echo esc_url(PVC_CHATBOT_APP_URL); ?>" target="_blank" class="button" style="background: #E13845; color: white; border: none; font-weight: bold; padding: 8px 18px; border-radius: 6px; font-size: 13px;">
                Open Web Dashboard ↗
            </a>
        </div>

        <div style="margin-top: 20px; display: grid; grid-template-columns: 2fr 1fr; gap: 20px;">
            <div style="background: white; border-radius: 12px; padding: 20px; border: 1px solid #e2e8f0; box-shadow: 0 4px 12px rgba(0,0,0,0.03);">
                <h2 style="margin-top: 0; color: #0f172a; font-size: 16px; border-bottom: 2px solid #f1f5f9; padding-bottom: 10px;">
                    📋 Live Chatbot Integration
                </h2>
                <p style="color: #475569; font-size: 13px; leading-height: 1.6;">
                    PVC Assistant is currently active on your WordPress website. All patient appointment requests (including Full Name, Phone Number, Email, Vascular Symptoms, Insurance, and Preferred Time) are captured automatically and routed to <strong><?php echo esc_html(PVC_COORDINATOR_EMAIL); ?></strong>.
                </p>

                <div style="background: #f8fafc; border-left: 4px solid #E13845; padding: 15px; border-radius: 6px; margin-top: 15px;">
                    <h4 style="margin: 0 0 5px 0; color: #0f172a;">How Patient Data Flow Works:</h4>
                    <ul style="margin: 0; padding-left: 18px; color: #334155; font-size: 12px; line-height: 1.8;">
                        <li><strong>Input Validation:</strong> Verifies complete full names, valid 10-digit phone numbers, and standard email formats.</li>
                        <li><strong>Coordinator Inbox:</strong> Direct email notifications dispatched to <code><?php echo esc_html(PVC_COORDINATOR_EMAIL); ?></code>.</li>
                        <li><strong>Web Portal:</strong> Manage requests in real-time inside the Coordinator Portal.</li>
                    </ul>
                </div>
            </div>

            <div style="background: white; border-radius: 12px; padding: 20px; border: 1px solid #e2e8f0; box-shadow: 0 4px 12px rgba(0,0,0,0.03);">
                <h2 style="margin-top: 0; color: #0f172a; font-size: 16px; border-bottom: 2px solid #f1f5f9; padding-bottom: 10px;">
                    ⚙️ Quick Settings
                </h2>
                <div style="font-size: 13px; color: #334155; space-y: 10px;">
                    <p><strong>Chatbot Status:</strong> <span style="color: #16a34a; font-weight: bold;">● Active & Live</span></p>
                    <p><strong>Widget Position:</strong> Bottom Right Floating Window</p>
                    <p><strong>Practice:</strong> Prime Vascular Care</p>
                </div>
            </div>
        </div>
    </div>
    <?php
}
