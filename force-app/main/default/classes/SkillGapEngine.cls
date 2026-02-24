public class SkillGapEngine {

    public static void calculateSkillGap(Id applicationId) {

        Application__c app = [
            SELECT Id, Student__c, Drive__r.Job_Role__c
            FROM Application__c
            WHERE Id = :applicationId
            LIMIT 1
        ];

        Id studentId = app.Student__c;
        Id jobRoleId = app.Drive__r.Job_Role__c;

        /* Required Skills */
        List<Required_Skill__c> requiredSkills = [
            SELECT Skill__r.Name,
                   Skill__c,
                   Required_Level__c
            FROM Required_Skill__c
            WHERE Job_Role__c = :jobRoleId
        ];

        /* Student Skills */
        List<Student_Skill__c> studentSkills = [
            SELECT Skill__c,
                   Skill__r.Name,
                   Profiency__c
            FROM Student_Skill__c
            WHERE Student__c = :studentId
        ];

        /* Build Student Skill Map */
        Map<Id, Decimal> studentSkillLevel = new Map<Id, Decimal>();

        for(Student_Skill__c ss : studentSkills){
            studentSkillLevel.put(ss.Skill__c, ss.Profiency__c);
        }

        Decimal totalScore = 0;
        Decimal maxScore = requiredSkills.size();

        List<String> missingSkills = new List<String>();

        for(Required_Skill__c rs : requiredSkills){

            Decimal studentLevel = studentSkillLevel.get(rs.Skill__c);

            if(studentLevel == null){
                missingSkills.add(rs.Skill__r.Name);
                continue;
            }

            Decimal requiredLevel = rs.Required_Level__c;

            if(requiredLevel > 0){

                /* ⭐ Numeric Accuracy Logic */

                Decimal ratio = studentLevel / requiredLevel;

                if(ratio > 1){
                    ratio = 1;
                }

                totalScore += ratio;
            }
        }

        Decimal matchPercentage = 0;

        if(maxScore > 0){
            matchPercentage = (totalScore / maxScore) * 100;
        }

        if(matchPercentage > 100){
            matchPercentage = 100;
        }

        /* Insert Result */
        Skill_Gap_Result__c result = new Skill_Gap_Result__c();

        result.Student__c = studentId;
        result.Job_Role__c = jobRoleId;
        result.Match_Percentage__c = matchPercentage;
        result.Missing_Skills__c = String.join(missingSkills, ', ');

        if(matchPercentage >= 80){
            result.Placement_Status__c = 'Ready for Placement';
        }
        else if(matchPercentage >= 50){
            result.Placement_Status__c = 'Needs Training';
        }
        else{
            result.Placement_Status__c = 'Not Eligible';
        }

        insert result;
    }
}