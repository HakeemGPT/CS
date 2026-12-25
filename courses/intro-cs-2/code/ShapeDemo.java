/**
   Polymorphism: Shape variables referring to
   Circle and Rectangle objects.
*/
public class ShapeDemo
{
   public static void main(String[] args)
   {
      Shape[] shapes = { new Circle(1.0), new Rectangle(3.0, 4.0), new Circle(2.5) };

      double total = 0;
      for (Shape s : shapes)
      {
         System.out.println(s);         // Calls Shape's toString
         total += s.area();             // Circle's or Rectangle's area
      }
      System.out.printf("Total area: %.2f%n", total);

      int circles = 0;
      for (Shape s : shapes)
         if (s instanceof Circle)
            circles++;
      System.out.println(circles + " circles");

      // Shape blob = new Shape("Blob");   // Error: Shape is abstract
      // shapes[0].getRadius();            // Error: Shape has no getRadius
   }
}
