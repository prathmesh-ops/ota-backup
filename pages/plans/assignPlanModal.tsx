import React, { useEffect, useState, KeyboardEvent } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Mail, CheckCircle, UserRound, X, PlusCircle } from "lucide-react";
import { toast } from "react-toastify";
import Api from "@/services/ApiServices";
import { Badge } from "@/components/ui/badge";
import ConfirmationDialog from "@/components/ui/confirmation-dialog";

interface PlanAssignModalProps {
  isOpen: boolean;
  onClose: any;
  selectedPlan?: any;
  fetchPlans?: any;
}



const PlanAssignModal: React.FC<PlanAssignModalProps> = ({
  isOpen,
  onClose,
  selectedPlan,
  fetchPlans,
}) => {
  const [email, setEmail] = useState("");
  const [assgnName, setAssgnName] = useState("");

  // Define a type for the user data
  type UserData = {
    name: string;
    email: string;
    isExisting?: boolean; // Flag to mark users who are already assigned to the plan
    isInSystem?: boolean; // Flag to mark users who are already in the system but not in this package
    isAssigned?: boolean; // Flag to mark users who are assigned to this package
    errorMessage?: string; // Error message to display
  };

  const [userList, setUserList] = useState<UserData[]>([]);
  const [isAssigning, setIsAssigning] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [formErrors, setFormErrors] = useState({
    name: "",
    email: "",
  });

  // State for confirmation dialog
  const [confirmDialogOpen, setConfirmDialogOpen] = useState(false);
  const [userToRemove, setUserToRemove] = useState<{ email: string; name: string } | null>(null);

  const isValidEmail = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  useEffect(() => {
    if (isOpen && selectedPlan) {
      // Reset form
      setEmail("");
      setAssgnName("");
      setFormErrors({ name: "", email: "" });

      // Initialize userList with existing users from selectedPlan
      if (selectedPlan.user_data && selectedPlan.user_data.length > 0) {
        const existingUsers = selectedPlan.user_data.map((user: any) => ({
          name: user.user_name,
          email: user.user_email,
          isExisting: true // Mark as existing user
        }));
        setUserList(existingUsers);
      } else {
        setUserList([]);
      }
    }
  }, [isOpen, selectedPlan]);

  const handleAssignPlan = async () => {
    // Check if there's a name and email in the input fields but not added to the list
    if ( assgnName.trim() && email.trim() && validateEmail(email)) {
      toast.warning("Please add the assigning user to the list first");
      return;
    }

    // Use userList if it has items, otherwise use the single email/name
    const users = userList.length > 0
      ? userList.map(user => ({ user_email: user.email, user_name: user.name }))
      : [{ user_email: email, user_name: assgnName }];

    const payload = {
      package_id: selectedPlan?.id,
      users: users,
    };

    setIsAssigning(true);
    try {
      const response = await Api.assignPlan(payload);
      if (response.status) {

        // Create a new user list with updated flags based on the response
        const updatedUserList = [...userList];

        // Process users that were successfully assigned
        if (response.data.data.assigned_users && response.data.data.assigned_users.length > 0) {
          response.data.data.assigned_users.forEach((assignedUser: any) => {
            const userIndex = updatedUserList.findIndex(user => user.email === assignedUser);
            if (userIndex !== -1) {
              updatedUserList[userIndex] = {
                ...updatedUserList[userIndex],
                isExisting: true,
                isAssigned: true,
                errorMessage: "User assigned to this package"
              };
            } else {
              // If the user is not in the list yet (might happen with direct API response), add them
              updatedUserList.push({
                name: assignedUser.user_name || "User",
                email: assignedUser.user_email,
                isExisting: true,
                isAssigned: true,
                errorMessage: "User assigned to this package"
              });
            }
          });
        }

        // Process users that are already in the package
        if (response.data.data.skipped_existing_in_package && response.data.data.skipped_existing_in_package.length > 0) {
          response.data.data.skipped_existing_in_package.forEach((skippedEmail: string) => {
            const userIndex = updatedUserList.findIndex(user => user.email === skippedEmail);
            if (userIndex !== -1) {
              updatedUserList[userIndex] = {
                ...updatedUserList[userIndex],
                isExisting: true,
                isAssigned: true,
                errorMessage: "User assigned to this package"
              };
            } else {
              // If the user is not in the list yet, add them
              updatedUserList.push({
                name: "User", // We don't have the name from the API in this case
                email: skippedEmail,
                isExisting: true,
                isAssigned: true,
                errorMessage: "User assigned to this package"
              });
            }
          });
        }

        // Process users that are in system but not in this package
        if (response.data.data.skipped_existing_in_system && response.data.data.skipped_existing_in_system.length > 0) {
          response.data.data.skipped_existing_in_system.forEach((skippedEmail: string) => {
            // Check if the email is in skipped_existing_in_package
            const isInPackage = response.data.data.skipped_existing_in_package &&
                               response.data.data.skipped_existing_in_package.includes(skippedEmail);

            // Only mark as error if user is in system but not in package
            if (!isInPackage) {
              const userIndex = updatedUserList.findIndex(user => user.email === skippedEmail);
              if (userIndex !== -1) {
                updatedUserList[userIndex] = {
                  ...updatedUserList[userIndex],
                  isInSystem: true,
                  errorMessage: "User already exists in system"
                };
              }
            }
          });
        }
        // Process users already assigned to other packages
        if (response.data.data.already_assigned_to_other_package && response.data.data.already_assigned_to_other_package.length > 0) {
          // Log the structure for debugging


          response.data.data.already_assigned_to_other_package.forEach((assignedUser: any) => {
            // Check if the email is in skipped_existing_in_package
            const isInPackage = response.data.data.skipped_existing_in_package &&
                               response.data.data.skipped_existing_in_package.includes(assignedUser.user_email);

            // Only mark as error if user is in system but not in package
            if (!isInPackage) {
              // Find the user in our list by email
              const userEmail = assignedUser.user_email;
              const userIndex = updatedUserList.findIndex(user => user.email === userEmail);
              if (userIndex !== -1) {
                updatedUserList[userIndex] = {
                  ...updatedUserList[userIndex],
                  isInSystem: true,
                  errorMessage: `Already assigned to "${assignedUser.assigned_package_name}"`
                };
              } else {
                // If the user is not in the list yet, add them
                updatedUserList.push({
                  name: "User", // We don't have the name from the API in this case
                  email: assignedUser.user_email,
                  isInSystem: true,
                  errorMessage: `Already assigned to "${assignedUser.assigned_package_name}"`
                });
              }
            }
          });
        }
        setUserList(updatedUserList);

        // Show toast messages based on the response
        const usersInSystemNotInPackage = response.data.data.skipped_existing_in_system?.filter(
          (email: string) => !response.data.data.skipped_existing_in_package?.includes(email)
        ) || [];

        if (usersInSystemNotInPackage.length > 0) {
          toast.error(`${usersInSystemNotInPackage.length} user(s) already exist in the system but are assigned to a different package.`);
        }

        // Show toast message for users already assigned to other packages
        if (response.data.data.already_assigned_to_other_package && response.data.data.already_assigned_to_other_package.length > 0) {
          const assignedUsers = response.data.data.already_assigned_to_other_package;
          toast.error(`${assignedUsers.length} user(s) are already assigned to other packages.`);
        }

        // If some users were successfully assigned, show success message
        if (response.data.data.total_provided > 0) {
          // toast.success(`Successfully assigned ${selectedPlan?.name} to ${response.data.data.assigned_users?.length} user(s).`);

          // If all users were successfully assigned or already in package, show success
          const allSuccessful = userList.every(user =>
            (response.data.data.assigned_users && response.data.data.assigned_users.some((assigned: any) => assigned.user_email === user.email)) ||
            (response.data.data.skipped_existing_in_package && response.data.data.skipped_existing_in_package.includes(user.email))
          );

          if (allSuccessful) {
            setIsSuccess(true);
            setTimeout(() => resetAndClose(), 1000);
          }
        } else if (response.data.data.skipped_existing_in_package && response.data.data.skipped_existing_in_package.length > 0) {
          // If all users were already in the package
          toast.info(`All users are already assigned to this package.`);
        } else {
          // All users were successfully assigned
          setIsSuccess(true);
          // toast.success(`Successfully assigned ${selectedPlan?.name}.`);
          setTimeout(() => resetAndClose(), 1000);
        }
      } else {
        if (response.data.data?.response?.data?.message === "User already exist in system") {
          toast.error("This user is already in system");
        } else {
          toast.error("Error assigning plan");
        }
      }
    } catch (err) {
      setIsSuccess(false);
      toast.error(`Error assigning ${selectedPlan?.name}.`);
      setTimeout(() => resetAndClose(), 1000);
    } finally {
      setIsAssigning(false);
      fetchPlans();
    }
  };
  const validateEmail = (value: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(value);
  };
  const validateName = (value: string) => /^[A-Za-z\s]{2,}$/.test(value.trim());
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setEmail(value);

    if (value && !validateEmail(value)) {
      setFormErrors({ ...formErrors, email: "Please enter a valid email address." });
    } else {
      setFormErrors({ ...formErrors, email: "" });
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && email.trim() && validateEmail(email) && assgnName.trim()) {
      e.preventDefault();
      addUserToBadges();
    }
  };

  const addUserToBadges = () => {
    // Check if email and name are valid
    if (email.trim() && validateEmail(email) && assgnName.trim()) {
      // Check if email already exists in the userList
      if (!userList.some(user => user.email === email.trim())) {
        setUserList([...userList, { email: email.trim(), name: assgnName.trim() }]);
        setEmail("");
        setAssgnName("")
        // Keep the name for the next entry
      } else {
        toast.info("Email already added");
      }
    } else if (!email.trim() || !validateEmail(email)) {
      toast.error("Please enter a valid email");
    } else if (!assgnName.trim()) {
      toast.error("Please enter a name");
    }
  };

  // Function to show confirmation dialog for removing a user
  const showRemoveUserConfirmation = (email: string, name: string, e?: React.MouseEvent) => {
    // Prevent event from bubbling up to parent dialogs
    e && e.stopPropagation();
    e && e.preventDefault();

    // Set the user to remove and open the confirmation dialog
    setUserToRemove({ email, name });
    setConfirmDialogOpen(true);
  };

  // Function to remove user from UI only (for users not yet assigned)
  const removeUserFromList = (emailToRemove: string) => {
    // Only remove users that are not marked as existing or assigned
    // But allow removing users that are in system but not in package (isInSystem)
    setUserList(userList.filter(user =>
      user.email !== emailToRemove ||
      ((user.isExisting === true || user.isAssigned === true) && !user.isInSystem)
    ));
  };

  // Function to remove user from plan via API
  const removeUserFromPlan = async () => {
    if (!userToRemove || !selectedPlan) return;

    try {
      const payload = {
        package_id: selectedPlan.id,
        email: userToRemove.email
      };

      const response = await Api.removeUserFromPlan(payload);

      if (response.status) {
        toast.success(`Successfully removed ${userToRemove.name} from ${selectedPlan.name}`);
        // Remove user from the list
        setUserList(userList.filter(user => user.email !== userToRemove.email));
        // Refresh plans
        fetchPlans();
      } else {
        toast.error(`Failed to remove user from plan: ${response.data?.response?.data?.message || 'Unknown error'}`);
      }
    } catch (error) {
      toast.error("An error occurred while removing the user");
    } finally {
      // Only close the confirmation dialog, not the main modal
      setUserToRemove(null);
      setConfirmDialogOpen(false);
    }
  };
  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;

    if (!value.trim()) {
      // If value is empty or only spaces
      setAssgnName(value);
      setFormErrors({ ...formErrors, name: "Name is required." });
    } else if (/^[A-Za-z\s]*$/.test(value)) {
      setAssgnName(value);
      setFormErrors({
        ...formErrors,
        name: validateName(value) ? "" : "Please enter a valid name.",
      });
    } else {
      // If invalid character typed
      setFormErrors({ ...formErrors, name: "Only letters and spaces are allowed." });
    }
  };

  const resetAndClose = () => {
    setEmail("");
    setAssgnName("");
    setUserList([]);
    setIsSuccess(false);
    setFormErrors({ name: "", email: "" });
    onClose();
  };

  return (
    <>
      {/* Confirmation Dialog for removing users */}
      <ConfirmationDialog
        isOpen={confirmDialogOpen}
        onClose={() => {
          // Only close the confirmation dialog, not the parent modal
          setConfirmDialogOpen(false);
        }}
        onConfirm={removeUserFromPlan}
        title="Remove User"
        description={`Are you sure you want to remove ${userToRemove?.name || 'this user'} from ${selectedPlan?.name || 'this plan'}?`}
        confirmText="Remove"
        cancelText="Cancel"
        variant="destructive"
      />

      <Dialog
        open={isOpen}
        onOpenChange={(open) => {
          if (!open) {
            resetAndClose();
          }
        }}
      >
        <DialogContent
          className="max-w-xl w-full p-4"
          onClick={(e) => e.stopPropagation()} // Prevent event bubbling
        >

    {isSuccess ? (
        <div className="flex flex-col items-center justify-center py-6 space-y-4">
          <CheckCircle className="h-16 w-16 text-green-500" />
          <p className="text-center text-lg font-medium">
            Plan successfully assigned!
          </p>
          <p className="text-center text-sm text-gray-500">
            {selectedPlan?.name} has been
            assigned to {userList.length > 0 ? `${userList.filter(user => !user.isInSystem).length} users` : email}
          </p>
        </div>
      ) : (
            <div className="p-2">

        <DialogHeader>
          <DialogTitle className="mb-4">
            Assign Plan
          </DialogTitle>
          <DialogDescription>
            Assign a subscription plan to one or multiple users by email.
          </DialogDescription>
        </DialogHeader>


          <div className="space-y-3 py-4">
            <div className="space-y-2">
              <Label htmlFor="plan">Selected Plan</Label>
              <div className="relative flex justify-between border border-gray-200 p-2 rounded-lg">
                <div className="text-[14px] text-gray-600">
                  {selectedPlan?.name}
                </div>
                <div className="text-[14px] text-gray-600">
                  ${selectedPlan?.price}
                </div>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="name">Assignee Name</Label>
              <div className="relative">
                <UserRound className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />
                <Input
                  id="name"
                  placeholder="john steve"
                  type="text"
                  value={assgnName}
                  onChange={(e) => handleNameChange(e)}
                  className="pl-10"
                  required
                />
              </div>
              {/* Name error message */}
              {(formErrors.name || !assgnName.trim()) && (
                <p className="text-[12px] text-red-500">
                  {formErrors.name || (!assgnName.trim() ? "Name is required." : "")}
                </p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email Address</Label>
              <div className="flex gap-2 items-center">
                <div className="relative flex-1">
                  <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />
                  <Input
                    id="email"
                    placeholder="user@example.com"
                    type="email"
                    value={email}
                    onChange={(e) => handleChange(e)}
                    onKeyDown={(e) => handleKeyDown(e)}
                    className="pl-10"
                  />
                </div>
                <Button
                  type="button"
                  onClick={addUserToBadges}
                  // variant="outline"
                  className="h-full"
                  disabled={!email.trim() || !validateEmail(email) || !assgnName.trim()}
                >
                  Add <PlusCircle className={`!h-[25px] !w-[25px] ${email.trim() && validateEmail(email) && assgnName.trim() ? '' : ''}`}/>
                </Button>
              </div>
              {/* Email error message */}
              {(formErrors.email || !email.trim() || !validateEmail(email)) && (
                <div className="text-[12px] text-red-500">
                  {formErrors.email ||
                   (!email.trim() ? "Email is required." :
                    !validateEmail(email) ? "Please enter a valid email address." : "")}
                </div>
              )}

              {/* User Badges */}
              {userList.length > 0 && (<div className="pt-4 pb-4">
                  <Label>Selected Users</Label>
                <div className="flex flex-wrap gap-2 pt-2">
                  {userList.map((user, index) => (
                    <Badge
                      key={index}
                      className={`px-3 py-1.5 flex items-center gap-1 relative ${
                        user.isExisting || user.isAssigned
                          ? "bg-blue-100 text-blue-800 hover:bg-blue-100"
                          : user.isInSystem
                          ? "bg-red-100 text-red-800 hover:bg-red-100"
                          : "bg-gray-100 text-gray-800 hover:bg-gray-200"
                      }`}
                    >
                      {/* Red X icon in the top-right corner for assigned users */}
                      {(user.isExisting || user.isAssigned) && (
                        <X
                          className="h-3.5 w-3.5 cursor-pointer absolute -top-1.5 -right-1.5 bg-red-500 text-white rounded-full p-0.5"
                          onClick={(e) => {
                            e.stopPropagation();
                            e.preventDefault();
                            showRemoveUserConfirmation(user.email, user.name, e);
                          }}
                        />
                      )}

                      <div className="flex flex-col">
                        <span className="font-semibold text-xs">{user.name}</span>
                        <span className="text-xs text-gray-500">{user.email}</span>
                        {user.errorMessage && (
                          <span className={`text-xs ${
                            user.isInSystem ? "text-red-600" :
                            (user.isExisting || user.isAssigned) ? "text-blue-600" : ""
                          }`}>
                            {user.errorMessage}
                          </span>
                        )}
                      </div>

                      {/* X icon for non-assigned users or users in system */}
                      {(!user.isExisting && !user.isAssigned) || user.isInSystem ? (
                        <X
                          className={`h-3.5 w-3.5 cursor-pointer ml-1 ${user.isInSystem ? "text-red-500" : ""}`}
                          onClick={() => removeUserFromList(user.email)}
                        />
                      ) : null}
                    </Badge>
                  ))}
                </div>
                </div>
              )}
            </div>
          </div>

        <DialogFooter>
          <Button variant="outline" onClick={resetAndClose}>
            Cancel
          </Button>
          {!isSuccess && (
            <Button
              onClick={handleAssignPlan}
              disabled={
                userList.length === 0||
                isAssigning ||
                (userList.length === 0 && (!assgnName || !email || !validateEmail(email))) ||
                !selectedPlan
              }
            >
              {isAssigning ? "Assigning..." : "Assign Plan"}
            </Button>
          )}
        </DialogFooter>
        </div>
      )}
      </DialogContent>
    </Dialog>
    </>
  );
};

export default PlanAssignModal;
