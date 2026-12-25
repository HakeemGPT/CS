/**
   A general employee: a name and a monthly salary.
   This class has no constructor, so Java provides a default one.
*/
public class Employee
{
   private String name;
   private double salary;            // Monthly salary

   public void setName(String n)
   {
      name = n;
   }

   public void setSalary(double s)
   {
      salary = s;
   }

   public String getName()
   {
      return name;
   }

   public double getSalary()
   {
      return salary;
   }

   /** Returns the pay for a year: 12 monthly salaries. */
   public double annualPay()
   {
      return salary * 12;
   }
}
