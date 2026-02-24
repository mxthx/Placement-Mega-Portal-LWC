public with sharing class SkillGapViewer {

    @AuraEnabled(cacheable=true)
    public static Skill_Gap_Result__c getResult(Id applicationId){

        Application__c app = [
            SELECT Student__c, Drive__r.Job_Role__c
            FROM Application__c
            WHERE Id = :applicationId
            LIMIT 1
        ];

        return [
            SELECT Id,
                   Student__r.Name,
                   Job_Role__r.Name,
                   Match_Percentage__c,
                   Placement_Status__c,
                   Missing_Skills__c
            FROM Skill_Gap_Result__c
            WHERE Student__c = :app.Student__c
            AND Job_Role__c = :app.Drive__r.Job_Role__c
            ORDER BY CreatedDate DESC
            LIMIT 1
        ];
    }
}