public with sharing class StudentSkillController {

    @AuraEnabled(cacheable=true)
    public static List<Skill__c> getSkills() {

        return [
            SELECT Id, Name
            FROM Skill__c
            ORDER BY Name
        ];
    }

    @AuraEnabled
    public static void saveStudentSkills(List<Student_Skill__c> skills) {

        if(skills == null || skills.isEmpty()){
            return;
        }

        insert skills;
    }
}