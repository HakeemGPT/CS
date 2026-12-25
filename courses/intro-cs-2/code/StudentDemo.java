/**
   Shows that Student's copies protect its private
   Address field from code outside the class.
*/
public class StudentDemo
{
   public static void main(String[] args)
   {
      Address addr = new Address("12 Olive St", "Abu Dis");
      Student lina = new Student("Lina", addr);

      addr.setCity("Ramallah");          // Change the outside object
      System.out.println(lina);          // Lina's copy is unchanged

      Address got = lina.getAddress();
      got.setCity("Hebron");             // Change the returned copy
      System.out.println(lina);          // Still unchanged

      Student omar = new Student("Omar");
      System.out.println(omar);
   }
}
