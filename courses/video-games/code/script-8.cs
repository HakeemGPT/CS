using System.Collections;
using UnityEngine;
using UnityEngine.SceneManagement;

// Build step 21: die on spikes or enemies, then load the Game Over scene.
public class script : MonoBehaviour
{
    private Rigidbody2D myRigidbody;
    private Animator myAnimator;

    [SerializeField]
    private float movementSpeed;

    private bool faceRight;
    private bool attack;
    private bool slide;

    [SerializeField]
    private Transform[] groundPoints;      // small empty objects under the feet
    [SerializeField]
    private float groundRadius;            // size of the check circle, for example 0.1
    [SerializeField]
    private LayerMask whatIsGround;        // set to the Ground layer
    [SerializeField]
    private bool airControl;               // can the player steer in the air?
    private bool isGrounded;
    private bool jump;
    [SerializeField]
    private float jumpForce;               // for example 600

    public GameObject projectile;                       // the Knife prefab
    public Vector2 velocity = new Vector2(10, 0);       // the knife's speed
    public Vector2 offset = new Vector2(0.4f, 0.1f);    // where it appears, from the ninja's centre
    public float cooldown = 1f;                         // seconds between throws
    private bool canShoot = true;

    private bool dead;
    [SerializeField]
    private float gameOverDelay = 2f;      // seconds to watch the Dead animation

    void Start()
    {
        faceRight = true;
        myRigidbody = GetComponent<Rigidbody2D>();
        myAnimator = GetComponent<Animator>();
    }

    // Update runs every frame: the right place to read key presses.
    void Update()
    {
        if (dead)
        {
            return;   // no more input once dead
        }
        HandleInput();
    }

    void FixedUpdate()
    {
        float horizontal = dead ? 0 : Input.GetAxis("Horizontal");
        isGrounded = IsGrounded();
        HandleMovement(horizontal);
        Flip(horizontal);
        HandleAttacks();
        ResetValues();
    }

    private void HandleMovement(float horizontal)
    {
        // Do not move while an attack animation is playing.
        // Also keep the current speed while sliding.
        if (!myAnimator.GetBool("slide") && !myAnimator.GetCurrentAnimatorStateInfo(0).IsTag("Attack") && (isGrounded || airControl))
        {
            myRigidbody.linearVelocity = new Vector2(horizontal * movementSpeed, myRigidbody.linearVelocity.y);
        }
        if (isGrounded && jump)
        {
            isGrounded = false;
            myRigidbody.AddForce(new Vector2(0, jumpForce));
        }
        // Start the slide; clear the flag once the Slide animation has finished.
        if (slide && !myAnimator.GetCurrentAnimatorStateInfo(0).IsName("Slide"))
        {
            myAnimator.SetBool("slide", true);
        }
        else if (!myAnimator.GetCurrentAnimatorStateInfo(0).IsName("Slide"))
        {
            myAnimator.SetBool("slide", false);
        }
        myAnimator.SetFloat("speed", Mathf.Abs(horizontal));
        // The "jump" parameter must exist in the Animator (type Bool).
        myAnimator.SetBool("jump", !isGrounded);
    }

    private void HandleAttacks()
    {
        // Start an attack only if one is not already playing.
        if (attack && !myAnimator.GetCurrentAnimatorStateInfo(0).IsTag("Attack"))
        {
            myAnimator.SetTrigger("attack");
            myRigidbody.linearVelocity = new Vector2(0, myRigidbody.linearVelocity.y); // stop, but keep falling
        }
    }

    private void HandleInput()
    {
        if (Input.GetKeyDown(KeyCode.LeftShift))
        {
            attack = true;
        }
        if (Input.GetKeyDown(KeyCode.LeftControl))
        {
            slide = true;
        }
        if (Input.GetKeyDown(KeyCode.Space))
        {
            jump = true;
        }
        if (Input.GetKeyDown(KeyCode.V) && canShoot)
        {
            ThrowKnife();
        }
    }

    private void Flip(float horizontal)
    {
        if (horizontal > 0 && !faceRight || horizontal < 0 && faceRight)
        {
            faceRight = !faceRight;
            Vector3 theScale = transform.localScale;
            theScale.x *= -1;
            transform.localScale = theScale;
        }
    }

    private void ResetValues()
    {
        attack = false;
        slide = false;
        jump = false;
    }

    // Create a knife in front of the ninja and send it flying.
    private void ThrowKnife()
    {
        if (projectile == null)
        {
            return;   // no prefab in the Projectile field
        }
        float direction = faceRight ? 1 : -1;
        Vector2 spawn = (Vector2)transform.position + new Vector2(offset.x * direction, offset.y);
        // Turning 180 degrees around Y mirrors the knife when the ninja faces left;
        // multiplying keeps any rotation you gave the prefab.
        Quaternion turn = Quaternion.Euler(0, faceRight ? 0 : 180, 0) * projectile.transform.rotation;
        GameObject knife = Instantiate(projectile, spawn, turn);
        knife.GetComponent<Rigidbody2D>().linearVelocity = new Vector2(velocity.x * direction, velocity.y);
        Destroy(knife, 2f);   // remove it after 2 seconds
        myAnimator.SetTrigger("throw");   // the Animator needs a Trigger parameter "throw"
        StartCoroutine(CanShoot());
    }

    // Block throwing until the cooldown has passed.
    IEnumerator CanShoot()
    {
        canShoot = false;
        yield return new WaitForSeconds(cooldown);
        canShoot = true;
    }

    // True if any ground point touches something on the Ground layer.
    private bool IsGrounded()
    {
        if (myRigidbody.linearVelocity.y <= 0)   // only when not moving up
        {
            foreach (Transform point in groundPoints)
            {
                Collider2D[] colliders = Physics2D.OverlapCircleAll(point.position, groundRadius, whatIsGround);
                for (int i = 0; i < colliders.Length; i++)
                {
                    if (colliders[i].gameObject != gameObject)
                    {
                        return true;
                    }
                }
            }
        }
        return false;
    }

    // Touching a spike or an enemy kills the ninja.
    private void OnTriggerEnter2D(Collider2D other)
    {
        if (!dead && (other.CompareTag("spike") || other.CompareTag("Enemy")))
        {
            dead = true;
            myAnimator.SetBool("dead", true);   // the Animator needs a Bool "dead"
            StartCoroutine(WaitBeforeGameOver());
        }
    }

    // Wait for the Dead animation, then show the Game Over scene.
    IEnumerator WaitBeforeGameOver()
    {
        yield return new WaitForSeconds(gameOverDelay);
        AudioListener.pause = true;
        SceneManager.LoadScene("GameOver");
    }
}
