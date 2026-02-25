public class SkillGapEngine {

    public static void calculateSkillGap(Id applicationId) {

        /* ⭐ Fetch Application */

        Application__c app = [
            SELECT Id, Student__c, Drive__r.Job_Role__c
            FROM Application__c
            WHERE Id = :applicationId
            LIMIT 1
        ];

        Id studentId = app.Student__c;
        Id jobRoleId = app.Drive__r.Job_Role__c;

        if(studentId == null || jobRoleId == null){
            return;
        }

        /* ⭐ Required Skills */

        List<Required_Skill__c> requiredSkills = [
            SELECT Skill__c, Skill__r.Name, Required_Level__c
            FROM Required_Skill__c
            WHERE Job_Role__c = :jobRoleId
        ];

        if(requiredSkills.isEmpty()){
            return;
        }

        /* ⭐ Student Skills */

        List<Student_Skill__c> studentSkills = [
            SELECT Skill__c, Profiency__c
            FROM Student_Skill__c
            WHERE Student__c = :studentId
        ];

        /* ⭐ Map Student Skill Levels */

        Map<Id, Decimal> studentSkillMap = new Map<Id, Decimal>();

        for(Student_Skill__c ss : studentSkills){
            studentSkillMap.put(ss.Skill__c, ss.Profiency__c);
        }

        /* ⭐ Evaluation Engine */

        Decimal totalScore = 0;
        Decimal maxScore = 0;

        List<String> missingSkills = new List<String>();

        for(Required_Skill__c rs : requiredSkills){

            Decimal requiredLevel = rs.Required_Level__c;
            maxScore += requiredLevel;

            if(studentSkillMap.containsKey(rs.Skill__c)){

                Decimal studentLevel = studentSkillMap.get(rs.Skill__c);

                if(studentLevel >= requiredLevel){

                    totalScore += requiredLevel;

                } else {

                    totalScore += studentLevel;

                    missingSkills.add(rs.Skill__r.Name + ' (Low Proficiency)');
                }

            } else {

                missingSkills.add(rs.Skill__r.Name);
            }
        }

        Decimal matchPercentage = 0;

        if(maxScore > 0){
            matchPercentage = (totalScore / maxScore) * 100;
        }

        /* ⭐ Placement Status Logic */

        String placementStatus;

        if(matchPercentage >= 80){
            placementStatus = 'Ready for Placement';
        }
        else if(matchPercentage >= 50){
            placementStatus = 'Needs Training';
        }
        else{
            placementStatus = 'Not Eligible';
        }

        /* ⭐ Prepare Missing Skills Text */

        String missingSkillsText;

        if(missingSkills.isEmpty()){
            missingSkillsText = 'Fully Qualified';
        }
        else{
            missingSkillsText = String.join(missingSkills, ', ');
        }

        /* ⭐ Insert Result */

        Skill_Gap_Result__c result = new Skill_Gap_Result__c();

        result.Student__c = studentId;
        result.Job_Role__c = jobRoleId;
        result.Match_Percentage__c = matchPercentage;
        result.Placement_Status__c = placementStatus;

        result.Missing_Skills__c = missingSkillsText;

        /* ✅ HELPER FIELD FIX 🔥🔥🔥 */
        result.Missing_Skills_Helper__c = missingSkillsText;

        insert result;
    }
}