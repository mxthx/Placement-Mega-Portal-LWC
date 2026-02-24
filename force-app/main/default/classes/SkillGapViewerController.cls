public with sharing class SkillGapViewerController {

    /* ⭐ Fetch Students (Dropdown / Future Filters) */

    @AuraEnabled(cacheable=true)
    public static List<Student__c> getStudents() {

        return [
            SELECT Id, Name
            FROM Student__c
            ORDER BY Name
        ];
    }

    /* ⭐ Fetch Latest Skill Gap Result */

    @AuraEnabled(cacheable=true)
    public static Skill_Gap_Result__c getLatestResult(Id studentId) {

        List<Skill_Gap_Result__c> results = [

            SELECT Id,
                   Match_Percentage__c,
                   Placement_Status__c,
                   Missing_Skills__c,
                   Student__r.Name,
                   Job_Role__r.Name,
                   CreatedDate

            FROM Skill_Gap_Result__c

            WHERE Student__c = :studentId

            ORDER BY CreatedDate DESC

            LIMIT 1
        ];

        if(results.isEmpty()){
            return null;
        }

        return results[0];
    }

    /* ⭐ Fetch ALL Skill Gap Results (Analytics Table) ⭐⭐⭐⭐⭐ */

    @AuraEnabled(cacheable=true)
    public static List<Skill_Gap_Result__c> getAllResults() {

        return [

            SELECT Id,
                   Match_Percentage__c,
                   Placement_Status__c,
                   Missing_Skills__c,
                   Student__r.Name,
                   Job_Role__r.Name,
                   CreatedDate

            FROM Skill_Gap_Result__c

            ORDER BY CreatedDate DESC
        ];
    }
}