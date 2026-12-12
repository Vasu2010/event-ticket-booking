
from app.database import SessionLocal
from app.models import User


def create_admin():
    email = input("Enter registered user's email: ").strip().lower()

    db = SessionLocal()

    try:
        user = db.query(User).filter(
            User.email == email
        ).first()

        if user is None:
            print("User not found. Register this account first.")
            return

        if user.role == "admin":
            print("This user is already an Admin.")
            return

        user.role = "admin"
        db.commit()

        print(f"Success! {user.email} is now an Admin.")

    except Exception as error:
        db.rollback()
        print(f"Unable to create Admin: {error}")

    finally:
        db.close()


if __name__ == "__main__":
    create_admin()
