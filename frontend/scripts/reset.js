/**
 * UltraOps Onboarding Reset Script
 * 
 * This script resets all onboarding-related data in localStorage
 * to allow for fresh demo experiences.
 * 
 * Usage:
 * 1. Open browser console on the UltraOps application
 * 2. Copy and paste this entire script
 * 3. Press Enter to execute
 * 4. Refresh the page to start fresh onboarding
 */

(function() {
    'use strict';
    
    console.log('🔄 UltraOps Onboarding Reset Script');
    console.log('===================================');
    
    // Onboarding-related localStorage keys used by the app
    const ONBOARDING_KEYS = [
        'msp_copilot_user_profile',
        'msp_copilot_company_settings', 
        'msp_copilot_onboarding_data'
    ];
    
    // Additional app data keys that might need reset for clean demo
    const APP_DATA_KEYS = [
        'msp_alerts',
        'msp_tickets', 
        'msp_devices',
        'msp_patches',
        'msp_assets',
        'msp_clients',
        'msp_invoices',
        'msp_scripts',
        'msp_conversations',
        'msp_knowledge'
    ];
    
    function resetOnboardingOnly() {
        console.log('🧹 Clearing onboarding data...');
        let clearedCount = 0;
        
        ONBOARDING_KEYS.forEach(key => {
            if (localStorage.getItem(key)) {
                localStorage.removeItem(key);
                console.log(`✅ Removed: ${key}`);
                clearedCount++;
            } else {
                console.log(`ℹ️  Not found: ${key}`);
            }
        });
        
        console.log(`\n🎉 Onboarding reset complete! Cleared ${clearedCount} items.`);
        console.log('🔄 Refresh the page to start fresh onboarding.');
        
        return clearedCount;
    }
    
    function resetAllAppData() {
        console.log('🧹 Clearing ALL application data...');
        let clearedCount = 0;
        
        [...ONBOARDING_KEYS, ...APP_DATA_KEYS].forEach(key => {
            if (localStorage.getItem(key)) {
                localStorage.removeItem(key);
                console.log(`✅ Removed: ${key}`);
                clearedCount++;
            } else {
                console.log(`ℹ️  Not found: ${key}`);
            }
        });
        
        console.log(`\n🎉 Complete reset finished! Cleared ${clearedCount} items.`);
        console.log('🔄 Refresh the page to start completely fresh.');
        
        return clearedCount;
    }
    
    function showCurrentData() {
        console.log('📊 Current localStorage data:');
        console.log('============================');
        
        console.log('\n🔐 Onboarding Data:');
        ONBOARDING_KEYS.forEach(key => {
            const data = localStorage.getItem(key);
            if (data) {
                try {
                    const parsed = JSON.parse(data);
                    console.log(`${key}:`, parsed);
                } catch (e) {
                    console.log(`${key}:`, data);
                }
            } else {
                console.log(`${key}: (not set)`);
            }
        });
        
        console.log('\n📱 App Data:');
        APP_DATA_KEYS.forEach(key => {
            const data = localStorage.getItem(key);
            if (data) {
                try {
                    const parsed = JSON.parse(data);
                    console.log(`${key}: ${Array.isArray(parsed) ? `Array(${parsed.length})` : typeof parsed}`);
                } catch (e) {
                    console.log(`${key}: ${data.length} chars`);
                }
            } else {
                console.log(`${key}: (not set)`);
            }
        });
    }
    
    // Make functions available globally for easy access
    window.UltraOpsReset = {
        onboarding: resetOnboardingOnly,
        all: resetAllAppData,
        show: showCurrentData
    };
    
    // Auto-execute onboarding reset
    const result = resetOnboardingOnly();
    
    console.log('\n🛠️  Available Commands:');
    console.log('UltraOpsReset.onboarding() - Reset only onboarding data');
    console.log('UltraOpsReset.all()        - Reset all application data');  
    console.log('UltraOpsReset.show()       - Show current localStorage data');
    
    return result;
})();