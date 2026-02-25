public with sharing class JobRoleController {

    @AuraEnabled(cacheable=true)
    public static List<Job_Role__c> getJobRoles() {

        return [
            SELECT Id, Name
            FROM Job_Role__c
            ORDER BY Name
        ];
    }
}