/**
   Calls inherited and new methods on a Manager object.
*/
public class ManagerDemo
{
   public static void main(String[] args)
   {
      Manager boss = new Manager();
      boss.setName("Huda");             // Inherited from Employee
      boss.setSalary(4000.0);           // Inherited from Employee
      boss.setTeamSize(6);              // Declared in Manager

      System.out.println(boss.getName());
      System.out.println(boss.annualPay());
      System.out.println(boss.getTeamSize());

      Employee clerk = new Employee();
      clerk.setName("Yousef");
      // clerk.setTeamSize(2);          // Error: an Employee is not a Manager
      // boss.salary = 5000.0;          // Error: salary is private to Employee
      System.out.println(clerk.getName() + " " + clerk.annualPay());
   }
}
