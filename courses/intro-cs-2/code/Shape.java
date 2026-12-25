/**
   An abstract shape: every shape has a name and an area,
   but only a specific kind of shape knows how to compute its area.
*/
public abstract class Shape
{
   private String name;

   public Shape(String name)
   {
      this.name = name;
   }

   public String getName()
   {
      return name;
   }

   /** Each subclass must override this. */
   public abstract double area();

   @Override
   public String toString()
   {
      return String.format("%s with area %.2f", name, area());
   }
}
