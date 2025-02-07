import { GetUserAccountQueryArgs } from "./useGetUserAccountQuery"

export const queryKeys = {
  userAccount: (args: GetUserAccountQueryArgs) => ["userAccount", args],
}
