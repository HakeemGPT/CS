/**
   Compares Room objects with == and equals, and
   copies them three different ways.
*/
public class RoomDemo
{
   public static void main(String[] args)
   {
      Room r1 = new Room("Main", 101, 30);
      Room r2 = new Room("Main", 101, 30);
      System.out.println(r1 == r2);           // Same object?
      System.out.println(r1.equals(r2));      // Same values?

      Room r3 = r1;                           // Reference copy
      Room r4 = new Room(r1);                 // Copy constructor
      Room r5 = r1.copy();                    // Copy method

      r1.setCapacity(45);
      System.out.println(r3.getCapacity());
      System.out.println(r4.getCapacity());
      System.out.println(r5.getCapacity());
      System.out.println(r1.equals(r4));
   }
}
