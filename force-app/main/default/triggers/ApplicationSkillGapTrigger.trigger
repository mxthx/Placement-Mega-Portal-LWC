trigger ApplicationSkillGapTrigger on Application__c (after insert) {

    for(Application__c app : Trigger.new){
        SkillGapEngine.calculateSkillGap(app.Id);
    }
}