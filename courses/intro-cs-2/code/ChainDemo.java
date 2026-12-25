/**
   Uses a chain of inheritance, and the methods
   every class inherits from Object.
*/
public class ChainDemo
{
   public static void main(String[] args)
   {
      Director rana = new Director();
      rana.setName("Rana");             // From Employee
      rana.setSalary(6000.0);           // From Employee
      rana.setTeamSize(20);             // From Manager
      rana.setBonus(10000.0);           // From Director
      System.out.println(rana.getName() + " leads " + rana.getTeamSize());
      System.out.println(rana.annualPay());

      Employee a = new Employee();
      Employee b = new Employee();
      a.setName("Same");
      b.setName("Same");
      System.out.println(a.equals(b));  // Object's equals: same object?
      System.out.println(a);            // Object's toString
   }
}
