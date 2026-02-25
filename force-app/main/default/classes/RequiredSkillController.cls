public with sharing class RequiredSkillController {

    @AuraEnabled(cacheable=true)
    public static List<Skill__c> getSkills() {

        return [
            SELECT Id, Name
            FROM Skill__c
            ORDER BY Name
        ];
    }

    @AuraEnabled
    public static void saveRequiredSkills(List<Required_Skill__c> skills) {

        if(skills == null || skills.isEmpty()){
            return;
        }

        insert skills;
    }
}