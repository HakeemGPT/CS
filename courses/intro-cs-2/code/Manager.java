/**
   A manager is an employee who also leads a team.
*/
public class Manager extends Employee
{
   private int teamSize;

   public void setTeamSize(int t)
   {
      teamSize = t;
   }

   public int getTeamSize()
   {
      return teamSize;
   }
}
